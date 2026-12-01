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
package org.gms.server;

import lombok.Getter;
import org.gms.net.server.Server;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.management.MBeanServer;
import javax.management.ObjectName;
import java.lang.management.ManagementFactory;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.ScheduledThreadPoolExecutor;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.atomic.AtomicInteger;

import static java.util.concurrent.TimeUnit.MILLISECONDS;
import static java.util.concurrent.TimeUnit.MINUTES;
import static java.util.concurrent.TimeUnit.SECONDS;

public class TimerManager implements TimerManagerMBean {
    private static final Logger log = LoggerFactory.getLogger(TimerManager.class);
    @Getter
    private static final TimerManager instance = new TimerManager();

    private ScheduledThreadPoolExecutor ses;

    private TimerManager() {
        MBeanServer mBeanServer = ManagementFactory.getPlatformMBeanServer();
        try {
            mBeanServer.registerMBean(this, new ObjectName("server:type=TimerManger"));
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public void start() {
        if (ses != null && !ses.isShutdown() && !ses.isTerminated()) {
            return;
        }
        ScheduledThreadPoolExecutor stpe = new ScheduledThreadPoolExecutor(4, new ThreadFactory() {
            private final AtomicInteger threadNumber = new AtomicInteger(1);

            @Override
            public Thread newThread(Runnable r) {
                Thread t = new Thread(r);
                t.setName("TimerManager-Worker-" + threadNumber.getAndIncrement());
                return t;
            }
        });
        //this is a no-no, it actually does nothing..then why the fuck are you doing it?
        stpe.setContinueExistingPeriodicTasksAfterShutdownPolicy(false);
        // 关服时不再执行排队中的一次性延时任务（例如已排期的关服、公告等），
        // 避免它们拖住线程池退出，影响后续存档流程。
        stpe.setExecuteExistingDelayedTasksAfterShutdownPolicy(false);
        stpe.setRemoveOnCancelPolicy(true);

        stpe.setKeepAliveTime(5, MINUTES);
        stpe.allowCoreThreadTimeOut(true);

        ses = stpe;
    }

    /**
     * 优雅停止定时任务线程池。
     * <p>
     * 原实现直接 shutdownNow()，会中断正在执行的定时任务线程：若此时该线程正在写库
     * （例如角色存档、CharacterSaveService 的周期保存），JDBC socket 读会被打断，
     * 抛出 "SQLException: interrupt"，存档失败甚至丢数据。
     * 因此这里先 shutdown 等待正在运行的任务自然结束，超时才强制中断。
     */
    public void stop() {
        ScheduledThreadPoolExecutor executor = ses;
        if (executor == null) {
            return;
        }
        if (executor.isShutdown()) {
            return;
        }

        executor.shutdown();

        // 关服流程本身可能就跑在定时任务线程上（例如定时关服），
        // 此时等待线程池结束会等到自己，只能先返回，由该线程执行完剩余流程。
        if (Thread.currentThread().getName().startsWith("TimerManager-Worker")) {
            return;
        }

        try {
            if (!executor.awaitTermination(10, SECONDS)) {
                log.warn("TimerManager did not terminate in 10s, forcing shutdownNow");
                executor.shutdownNow();
            }
        } catch (InterruptedException e) {
            executor.shutdownNow();
            Thread.currentThread().interrupt();
        }
    }

    public Runnable purge() {//Yay?
        return () -> {
            Server.getInstance().forceUpdateCurrentTime();
            ses.purge();
        };
    }

    public ScheduledFuture<?> register(Runnable r, long repeatTime, long delay) {
        return ses.scheduleAtFixedRate(new TimerRunner(r), delay, repeatTime, MILLISECONDS);
    }

    public ScheduledFuture<?> register(Runnable r, long repeatTime) {
        return ses.scheduleAtFixedRate(new TimerRunner(r), 0, repeatTime, MILLISECONDS);
    }

    /**
     * 固定延迟调度：上一轮执行结束到下一轮开始间隔固定时长。
     * 适合保存类任务：单轮超周期不会追赶积压，避免保存任务在卡顿后
     * 连续追赶触发多次 DB 写入。
     */
    public ScheduledFuture<?> registerWithFixedDelay(Runnable r, long repeatTime, long delay) {
        return ses.scheduleWithFixedDelay(new TimerRunner(r), delay, repeatTime, MILLISECONDS);
    }

    public ScheduledFuture<?> update(ScheduledFuture<?> sf, Runnable r, long repeatTime) {
       stop(sf);
        return ses.scheduleAtFixedRate(new TimerRunner(r), 0, repeatTime, MILLISECONDS);
    }

    public void stop(ScheduledFuture<?> sf) {
        if (sf != null && !sf.isCancelled()) {
            sf.cancel(false);
        }
    }

    public ScheduledFuture<?> schedule(Runnable r, long delay) {
        return ses.schedule(new TimerRunner(r), delay, MILLISECONDS);
    }

    public ScheduledFuture<?> scheduleAtTimestamp(Runnable r, long timestamp) {
        return schedule(r, timestamp - System.currentTimeMillis());
    }

    @Override
    public long getActiveCount() {
        return ses.getActiveCount();
    }

    @Override
    public long getCompletedTaskCount() {
        return ses.getCompletedTaskCount();
    }

    @Override
    public int getQueuedTasks() {
        return ses.getQueue().toArray().length;
    }

    @Override
    public long getTaskCount() {
        return ses.getTaskCount();
    }

    @Override
    public boolean isShutdown() {
        return ses.isShutdown();
    }

    public boolean isTerminated() {
        return ses.isTerminated();
    }


    private static class TimerRunner implements Runnable {
        Runnable r;

        public TimerRunner(Runnable r) {
            this.r = r;
        }

        @Override
        public void run() {
            try {
                r.run();
            } catch (Throwable t) {
                log.error("Error in scheduled task", t);
            }
        }
    }
}