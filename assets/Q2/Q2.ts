/**
按照要求在 {@link Q2.onStartBtnClick} 中编写一段异步任务处理逻辑，具体执行步骤如下：
1. 调用 {@link Q2.loadConfig} 加载配置文件，获取资源列表
2. 根据资源列表调用 {@link Q2.loadFile} 加载资源文件
3. 资源列表中的所有文件加载完毕后，调用 {@link Q2.initSystem} 进行系统初始化
4. 系统初始化完成后，打印日志

- 附加要求
1. 加载文件时，需要做并发控制，最多并发 3 个文件
2. 加载文件时，需要添加超时控制，超时时间为 5 秒
3. 加载文件失败时，需要对单文件做 backoff retry 处理，重试次数为 3 次
4. 对错误进行捕获并打印输出
*/

const { ccclass, property } = cc._decorator;

@ccclass
export default class Q2 extends cc.Component {
    public async onStartBtnClick() {
        // TODO: 请在此处开始作答
        try {
            // 1. 加载配置文件，获取资源列表
            console.log('开始加载配置文件...');
            const fileList = await this.loadConfig();
            console.log(`配置文件加载成功，共 ${fileList.length} 个文件`);

            // 2. 并发加载资源文件（最多并发3个，带超时和重试机制）
            console.log('开始加载资源文件...');
            await this.loadFilesWithTimes(fileList, 3);
            console.log('所有资源文件加载完成');

            // 3. 系统初始化
            console.log('开始系统初始化...');
            await this.initSystem();

            // 4. 系统初始化完成
            console.log('系统初始化完成！');

        } catch (error) {
            console.error('系统初始化失败，Error:', error);
        }

    }

    // #region 以下是辅助测试题而写的一些 mock 函数，请勿修改

    /**
     * 加载配置文件
     * @returns 文件列表
     */
    public async loadConfig(): Promise<string[]> {
        return new Promise((resolve, reject) => {
            console.log('load config start');
            setTimeout(() => {
                if (Math.random() > 0.01) {
                    console.log('load config success');
                    const files: string[] = [];
                    for (let i = 0; i < 10; i++) {
                        files.push(`file-${i}`);
                    }
                    resolve(files);
                } else {
                    console.log('load config failed');
                    reject();
                }
            }, 1000);
        });
    }

    /**
     * 加载文件
     * @param file 
     * @returns 
     */
    public async loadFile(file: string): Promise<void> {
        return new Promise((resolve, reject) => {
            console.log(`load file start: ${file}`);
            setTimeout(() => {
                if (Math.random() > 0.01) {
                    console.log(`load file success: ${file}`);
                    resolve();
                } else {
                    console.log(`load file failed: ${file}`);
                    reject();
                }
            }, Math.floor(Math.random() * 2000) + 1000);
        });
    }

    /**
     * 初始化系统
     * @returns 
     */
    public async initSystem(): Promise<void> {
        return new Promise((resolve, reject) => {
            console.log('init system start');
            setTimeout(() => {
                console.log('init system success');
                resolve();
            }, 1000);
        });
    }

    // #endregion

    private async loadFilesWithTimes(fileList: string[], maxConcurrency: number): Promise<void> {
        let activeTaskCount = 0;
        let completedCount = 0;
        const queue: Array<{ file: string, resolve: () => void, reject: (error: any) => void }> = [];

        // 处理单个文件加载
        const processFile = async (file: string): Promise<void> => {
            const maxRetries = 3;
            const timeoutMs = 5000;

            for (let attempt = 1; attempt <= maxRetries; attempt++) {
                try {
                    console.log(`加载文件【${file}】, 尝试第 ${attempt} 次`);

                    const timeoutPromise = new Promise<void>((_, reject) => {
                        setTimeout(() => reject(new Error(`文件【${file}】加载超时`)), timeoutMs);
                    });

                    await Promise.race([this.loadFile(file), timeoutPromise]);

                    console.log(`文件【${file}】加载成功`);
                    completedCount++;
                    console.log(`进度: ${completedCount}/${fileList.length}`);
                    return;

                } catch (error) {
                    console.warn(`文件【${file}】加载失败, 第 ${attempt} 次尝试, 错误:`, error);

                    if (attempt === maxRetries) {
                        throw error;
                    }
                    const backoffDelay = Math.pow(2, attempt - 1) * 1000;
                    await new Promise(resolve => setTimeout(resolve, backoffDelay));
                }
            }
        };

        // 处理队列
        const processQueue = async (): Promise<void> => {
            if (activeTaskCount >= maxConcurrency || queue.length === 0) {
                return;
            }

            activeTaskCount++;
            const task = queue.shift();
            if (!task) return;

            const { file, resolve: taskResolve, reject: taskReject } = task;

            try {
                await processFile(file);
                taskResolve();
            } catch (error) {
                taskReject(error);
            } finally {
                activeTaskCount--;
                processQueue();
            }
        };

        // 创建所有文件的加载 Promise
        const promises = fileList.map(file =>
            new Promise<void>((resolve, reject) => {
                queue.push({ file, resolve, reject });
                processQueue();
            }).catch(error => {
                console.error(`文件【${file}】最终加载失败:`, error);
            })
        );

        // 等待所有文件完成
        await Promise.all(promises);
    }
}
