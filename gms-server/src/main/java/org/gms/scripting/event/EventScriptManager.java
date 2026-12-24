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
package org.gms.scripting.event;

import org.gms.net.server.channel.Channel;
import org.gms.server.maps.MapManager;
import org.slf4j.LoggerFactory;
import org.gms.scripting.AbstractScriptManager;
import org.gms.scripting.SynchronizedInvocable;

import javax.script.Invocable;
import javax.script.ScriptEngine;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Map.Entry;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 事件脚本管理器，负责加载、初始化和执行 JavaScript 事件脚本
 * @author Matze
 */
public class EventScriptManager extends AbstractScriptManager {
    private static final org.slf4j.Logger log = LoggerFactory.getLogger(EventScriptManager.class); // SLF4J 日志实例
    private static final String INJECTED_VARIABLE_NAME = "em"; // 注入到 JS 引擎的变量名
    private static EventEntry fallback; // 后备事件（如默认事件）
    private final Map<String, EventEntry> events = new ConcurrentHashMap<>(); // 存储事件名与事件实体的映射
    private boolean active = false; // 管理器是否激活

    /**
     * 事件实体类，封装 JS 调用接口和事件管理器
     */
    private static class EventEntry {
        public ScriptEngine engine; // 该事件独占的 JS 引擎（独立 polyglot Context）
        public Invocable iv; // 可调用的 JS 引擎接口
        public EventManager em; // 事件管理器

        public EventEntry(ScriptEngine engine, Invocable iv, EventManager em) {
            this.engine = engine; // 保存引擎引用，销毁时用于释放 Context
            this.iv = iv; // 初始化 JS 调用接口
            this.em = em; // 初始化事件管理器
        }
    }

    /**
     * 构造函数，加载并初始化所有事件脚本
     * @param channel 游戏频道（上下文）
     * @param scripts 事件脚本名称数组
     */
    public EventScriptManager(final Channel channel, String[] scripts) {
        for (String script : scripts) {
            if (!script.isEmpty()) {
                // 单个脚本加载失败时跳过，避免整批事件脚本因一个坏文件而全部失效。
                EventEntry entry = initializeEventEntry(script, channel);
                if (entry != null) {
                    events.put(script, entry); // 加载并存储每个脚本
                }
            }
        }

        init(); // 初始化所有事件
        // fallback 是静态共享字段，加载失败时不要用 null 覆盖，否则会连带影响其他频道。
        EventEntry example = events.remove("0_EXAMPLE"); // 移除并保留后备事件
        if (example != null) {
            fallback = example;
        }
    }

    /**
     * 获取指定事件的事件管理器
     * @param event 事件名称
     * @return 对应的事件管理器，若不存在则返回后备事件
     */
    public EventManager getEventManager(String event) {
        EventEntry entry = events.get(event); // 查找事件
        if (entry == null) {
            return fallback.em; // 返回后备事件
        }
        return entry.em; // 返回找到的事件
    }

    /**
     * 检查事件管理器是否激活
     * @return true 表示已激活
     */
    public boolean isActive() {
        return active; // 返回激活状态
    }

    /**
     * 初始化所有事件脚本，调用其 JS 中的 init() 函数
     */
    public final void init() {
        // 脚本 init 阶段取到的地图实例会被脚本变量长期持有，标记后不再参与地图缓存淘汰
        MapManager.beginScriptInitWindow();
        try {
            for (EventEntry entry : events.values()) {
                try {
                    entry.iv.invokeFunction("init", (Object) null); // 调用 JS 的 init 方法
                } catch (Exception ex) {
                    log.error("Error on script（事件脚本初始化出错）: {}", entry.em.getName(), ex); // 记录错误日志
                }
            }
        } finally {
            MapManager.endScriptInitWindow();
        }

        active = events.size() > 1; // 如果事件数 >1，标记为激活状态
    }

    /**
     * 重新加载所有事件脚本
     */
    private void reloadScripts() {
        Set<Entry<String, EventEntry>> eventEntries = new HashSet<>(events.entrySet()); // 复制当前事件集合
        if (eventEntries.isEmpty()) {
            return; // 无事件时直接返回
        }

        Channel channel = eventEntries.iterator().next().getValue().em.getChannelServer(); // 获取频道上下文
        Set<EventEntry> replaced = new HashSet<>(); // 被替换掉的旧事件实体
        for (Entry<String, EventEntry> entry : eventEntries) {
            String script = entry.getKey();
            EventEntry replacement = initializeEventEntry(script, channel); // 重新加载每个脚本
            if (replacement == null) {
                // 新脚本加载失败时保留旧实体，避免一次热重载把原本可用的事件也清掉。
                continue;
            }
            replaced.add(entry.getValue()); // 先记录旧实体，替换完成后再统一释放
            events.put(script, replacement);
        }

        // 旧引擎已无任何引用，必须显式关闭，否则每次热重载都会永久留下一批 polyglot Context。
        closeEngines(replaced);
    }

    /**
     * 关闭一组事件实体对应的 JS 引擎
     * @param entries 已废弃的事件实体
     */
    private void closeEngines(Iterable<EventEntry> entries) {
        for (EventEntry entry : entries) {
            closeQuietly(entry.engine, "event/" + entry.em.getName() + ".js");
        }
    }

    /**
     * 初始化单个事件脚本的入口
     * @param script 脚本名称
     * @param channel 游戏频道
     * @return 事件实体（包含 JS 引擎和事件管理器）
     */
    private EventEntry initializeEventEntry(String script, Channel channel) {
        ScriptEngine engine = getInvocableScriptEngine("event/" + script + ".js"); // 获取 JS 引擎
        if (engine == null) {
            return null; // 脚本缺失或加载失败，调用方跳过该事件
        }
        Invocable iv = SynchronizedInvocable.of((Invocable) engine); // 包装为线程安全的调用接口
        EventManager eventManager = new EventManager(channel, iv, script); // 创建事件管理器
        engine.put(INJECTED_VARIABLE_NAME, eventManager); // 向 JS 引擎注入变量 "em"
        return new EventEntry(engine, iv, eventManager); // 返回事件实体
    }

    /**
     * 重新加载所有事件脚本（外部调用入口）
     */
    public void reload() {
        cancel(); // 取消当前所有事件
        reloadScripts(); // 重新加载脚本
        init(); // 重新初始化
    }

    /**
     * 取消所有事件执行
     */
    public void cancel() {
        active = false; // 标记为未激活
        for (EventEntry entry : events.values()) {
            entry.em.cancel(); // 调用每个事件的取消方法
        }
    }

    /**
     * 销毁事件管理器，清理资源
     */
    public void dispose() {
        if (events.isEmpty()) {
            return; // 无事件时直接返回
        }

        Set<EventEntry> eventEntries = new HashSet<>(events.values()); // 复制事件集合
        events.clear(); // 清空映射表

        active = false; // 标记为未激活
        for (EventEntry entry : eventEntries) {
            entry.em.cancel(); // 取消所有事件
        }

        // cancel 只停止事件调度，脚本引擎本身仍持有 polyglot Context，
        // 必须显式 close 才能让 Truffle 侧结构与代理类被卸载。
        closeEngines(eventEntries);
    }

    public List<EventManager> getEventManagers() {
        return events.values().stream().map(entry -> entry.em).toList();
    }
}