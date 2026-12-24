package org.gms.net.netty;

public abstract class AbstractServer {
    /**
     * Netty 默认线程数 = CPU 核数 * 2，且每个服务实例都会独立创建 boss/worker 两个 EventLoopGroup。
     * 本服务是「1 个登录服 + N 个频道服」，线程数会按服务数成倍放大，
     * 20 核机器上 6 个服务就是 6 * (40 + 40) = 480 个线程，线程栈占用非常可观。
     * 因此这里显式指定线程数，并允许通过系统属性覆盖。
     */
    private static final int BOSS_THREADS = Integer.getInteger("beidou.netty.bossThreads", 1);
    private static final int WORKER_THREADS = Integer.getInteger("beidou.netty.workerThreads", 16);

    final int port;

    AbstractServer(int port) {
        this.port = port;
    }

    static int bossThreads() {
        return BOSS_THREADS;
    }

    static int workerThreads() {
        return WORKER_THREADS;
    }

    public abstract void start();
    public abstract void stop();
}