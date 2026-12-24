/*
This file is part of the OdinMS Maple Story Server
Copyright (C) 2008 Patrick Huy <patrick.huy@frz.cc>
Matthias Butz <matze@odinms.de>
Jan Christian Meyer <vimes@odinms.de>

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation version 3 as published by
the Free Software Foundation. You may not use, modify or distribute
this program under any other version of the GNU Affero General Public
License.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program.  If not, see <http://www.gnu.org/licenses/>.
 */
package org.gms.scripting;

import org.gms.client.Client;
import com.oracle.truffle.js.scriptengine.GraalJSScriptEngine;
import org.gms.manager.ServerManager;
import org.gms.property.ServiceProperty;
import org.gms.util.I18nUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.script.*;
import java.io.BufferedReader;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

/**
 * @author Matze
 */
public abstract class AbstractScriptManager {
    private static final Logger log = LoggerFactory.getLogger(AbstractScriptManager.class);
    private static final String SCRIPT_DIRECTORY = "scripts";
    private final ScriptEngineFactory sef;

    protected AbstractScriptManager() {
        // 这里只是借用一个临时引擎实例来获取工厂，用于批量创建脚本引擎。
        // 注意：绝对不能对这个临时实例调用 close()。
        // GraalJSScriptEngine 与其工厂共享同一个 polyglot Engine，close() 会在该 Engine 上初始化一个
        // 使用默认 host access 配置的 Context；之后再按 allowHostAccess=true 创建 Context 时就会抛出
        // IllegalStateException: Found different host access configuration for a context with a shared engine。
        // 该临时实例从未 eval，也就不会真正创建 Context，因此交给 GC 即可，不存在 Context 泄漏。
        sef = new ScriptEngineManager().getEngineByName("graal.js").getFactory();
    }

    /**
     * 关闭脚本引擎。GraalJS 引擎持有独立的 polyglot Context，
     * 不显式 close 的话 Truffle 侧结构与相关代理类无法被卸载，会持续占用 Metaspace。
     */
    protected static void closeQuietly(Object target, String desc) {
        if (!(target instanceof AutoCloseable closeable)) {
            return;
        }

        try {
            closeable.close();
        } catch (Exception e) {
            log.warn(I18nUtil.getLogMessage("AbstractScriptManager.closeQuietly.warn1"), desc, e);
        }
    }

    protected ScriptEngine getInvocableScriptEngine(String path) {
        // 读取当前服务端语言配置，用于拼出 scripts-语言 目录名，例如 scripts-zh-CN。
        ServiceProperty serviceProperty = ServerManager.getApplicationContext().getBean(ServiceProperty.class);

        // 默认脚本目录始终是 scripts，里面保留英文原版脚本。
        Path scriptPath = Path.of(SCRIPT_DIRECTORY, path);
        // 语言脚本目录只放已本地化的脚本文件，不要求复制完整 scripts 目录。
        Path scriptLangPath = Path.of(SCRIPT_DIRECTORY + "-" + serviceProperty.getLanguage(), path);

        // 按文件级别选择脚本：先找语言文件，找不到再回退到英文原版文件。
        Path actualPath;
        if (Files.exists(scriptLangPath)) {
            actualPath = scriptLangPath;
        } else if (Files.exists(scriptPath)) {
            actualPath = scriptPath;
        } else {
            return null;
        }

        // 为本次实际命中的脚本文件创建独立 JS 引擎。
        ScriptEngine engine = sef.getScriptEngine();
        if (!(engine instanceof GraalJSScriptEngine graalScriptEngine)) {
            closeQuietly(engine, path);
            throw new IllegalStateException(I18nUtil.getExceptionMessage("AbstractScriptManager.getInvocableScriptEngine.exception1"));
        }

        // 开启脚本访问 Java 类的能力，保持现有脚本里的 Java.type 调用可用。
        enableScriptHostAccess(graalScriptEngine);

        // 用 UTF-8 读取并执行脚本；执行失败时返回 null，让调用方按原逻辑处理缺失脚本。
        try (BufferedReader br = Files.newBufferedReader(actualPath, StandardCharsets.UTF_8)) {
            engine.eval(br);
        } catch (final ScriptException t) {
            log.warn(I18nUtil.getLogMessage("AbstractScriptManager.getInvocableScriptEngine.warn1"), path, t);
            // eval 已经创建过 Context，此时关闭是安全的，否则每次脚本语法错误都会泄漏一个 Context。
            closeQuietly(graalScriptEngine, path);
            return null;
        } catch (final IOException t) {
            log.warn(I18nUtil.getLogMessage("AbstractScriptManager.getInvocableScriptEngine.warn1"), path, t);
            // 读文件失败说明 eval 从未执行，Context 也就不存在。
            // 此处不能 close：close() 会在共享 Engine 上创建一个默认 host access 配置的 Context，
            // 之后所有正常脚本都会因 host access 配置冲突而加载失败。交给 GC 即可。
            return null;
        }

        return graalScriptEngine;
    }

    protected ScriptEngine getInvocableScriptEngine(String path, Client c) {
        // 缓存键统一使用默认脚本前缀加相对路径，读取与写入必须使用同一个 key，否则缓存永远无法命中。
        String scriptKey = SCRIPT_DIRECTORY + "/" + path;
        ScriptEngine engine = c.getScriptEngine(scriptKey);
        if (engine == null) {
            // 客户端当前没有缓存时，再按文件级 i18n 规则加载脚本。
            engine = getInvocableScriptEngine(path);
            if (engine != null) {
                c.setScriptEngine(scriptKey, engine);
            }
        }

        return engine;
    }

    /**
     * 允许脚本通过 Java.type() 查找并调用服务端 Java 类。
     */
    private void enableScriptHostAccess(GraalJSScriptEngine engine) {
        // GraalJS 的 host 访问开关需要写入引擎作用域绑定。
        Bindings bindings = engine.getBindings(ScriptContext.ENGINE_SCOPE);
        bindings.put("polyglot.js.allowHostAccess", true);
        bindings.put("polyglot.js.allowHostClassLookup", true);
    }

    protected void resetContext(String path, Client c) {
        // 重置时使用同一个缓存 key，确保能清掉上面 setScriptEngine 写入的脚本引擎。
        c.removeScriptEngine(SCRIPT_DIRECTORY + "/" + path);
    }
}