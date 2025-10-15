/**
界面上有三个输入框，分别对应 X,Y,Z 的值，请实现 {@link Q1.onGenerateBtnClick} 函数，生成一个 10 × 10 的可控随机矩阵，并显示到界面上，矩阵要求如下：
1. {@link COLORS} 中预定义了 5 种颜色
2. 每个点可选 5 种颜色中的 1 种
3. 按照从左到右，从上到下的顺序，依次为每个点生成颜色，(0, 0)为左上⻆点，(9, 9)为右下⻆点，(0, 9)为右上⻆点
4. 点(0, 0)随机在 5 种颜色中选取
5. 其他各点的颜色计算规则如下，设目标点坐标为(m, n）：
    a. (m, n - 1)所属颜色的概率为基准概率加 X%
    b. (m - 1, n)所属颜色的概率为基准概率加 Y%
    c. 如果(m, n - 1)和(m - 1, n)同色，则该颜色的概率为基准概率加 Z%
    d. 其他颜色平分剩下的概率
*/

const { ccclass, property } = cc._decorator;

const COLORS = [
    cc.Color.RED,
    cc.Color.GREEN,
    cc.Color.BLUE,
    cc.Color.YELLOW,
    cc.Color.ORANGE,
];

// 每个格子的大小
const GRID_ITEM_SIZE = 60;

@ccclass
export default class Q1 extends cc.Component {

    @property(cc.EditBox)
    private xEditBox: cc.EditBox = null;

    @property(cc.EditBox)
    private yEditBox: cc.EditBox = null;

    @property(cc.EditBox)
    private zEditBox: cc.EditBox = null;

    @property(cc.Node)
    private gridRootNode: cc.Node = null;

    @property(cc.Prefab)
    private gridItemPrefab: cc.Prefab = null;

    public onGenerateBtnClick() {
        // TODO: 请在此处开始作答
        let numX = this.getInputNum(this.xEditBox.string);
        let numY = this.getInputNum(this.yEditBox.string);
        let numZ = this.getInputNum(this.zEditBox.string);
        let colorMatrix = this.generateColorMatrix(numX, numY, numZ);
        let nodePos = this.getNodePos(10, 10, GRID_ITEM_SIZE);
        for (let i = 0; i < colorMatrix.length; i++) {
            for (let j = 0; j < colorMatrix[i].length; j++) {
                let colorIndex = colorMatrix[i][j];
                let color = COLORS[colorIndex];
                let node = cc.instantiate(this.gridItemPrefab);
                node.color = color;
                node.setContentSize(GRID_ITEM_SIZE, GRID_ITEM_SIZE);
                node.parent = this.gridRootNode;
                node.position = nodePos[i][j];
            }
        }
    }

    private getNodePos(cols: number, rows: number, size: number = GRID_ITEM_SIZE): Array<Array<cc.Vec3>> {
        let positions = Array(rows).fill(undefined).map(() => Array(cols).fill(cc.Vec3.ZERO));
        let matrixWidth = cols * size;
        let matriyHeight = rows * size;
        let startX = (-matrixWidth + size) * 0.5;
        let startY = (matriyHeight - size) * 0.5;

        // 计算每个节点的坐标
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                let x = startX + col * size;
                let y = startY - row * size;
                positions[row][col] = cc.v3(x, y);
            }
        }

        return positions;
    }

    private generateColorMatrix(x: number, y: number, z: number, size: number = 10): Array<Array<number>> {
        const numColors = COLORS.length;
        const matrix = Array(size).fill(undefined).map(() => Array(size).fill(-1));
        const baseProb = 1 / numColors; // 基准概率
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                if (i === 0 && j === 0) {
                    matrix[i][j] = Math.floor(Math.random() * numColors);
                    continue;
                }
                const randoms = Array(numColors).fill(0);
                let totalBonus = 0;
                const leftColor = j > 0 ? matrix[i][j - 1] : -1;
                const topColor = i > 0 ? matrix[i - 1][j] : -1;
                if (leftColor !== -1) {
                    randoms[leftColor] += x;
                    totalBonus += x;
                }

                if (topColor !== -1) {
                    randoms[topColor] += y;
                    totalBonus += y;
                }
                if (leftColor !== -1 && topColor !== -1 && leftColor === topColor) {
                    randoms[leftColor] += z;
                    totalBonus += z;
                }
                const remainingProb = 1 - totalBonus;
                for (let k = 0; k < numColors; k++) {
                    randoms[k] += remainingProb / numColors;
                }
                
                // 确保概率总和为1（处理浮点数精度）
                const probSum = randoms.reduce((sum, prob) => sum + prob, 0);
                if (Math.abs(probSum - 1) > 0.0001) {
                    const scale = 1 / probSum;
                    for (let k = 0; k < numColors; k++) {
                        randoms[k] *= scale;
                    }
                }

                // 根据概率分布随机选择颜色
                matrix[i][j] = this.getRandomColor(randoms);
            }
        }

        return matrix;
    }

    private getRandomColor(randoms: Array<number>): number {
        const rand = Math.random();
        let cum = 0;
        for (let i = 0; i < randoms.length; i++) {
            cum += randoms[i];
            if (rand <= cum) {
                return i;
            }
        }
        return randoms.length - 1;
    }

    private getInputNum(str: string): number {
        let num = 0;
        if (this.isNumberRegex(str)) {
            num = parseFloat(str) / 100;
            num = num > 1 ? 1 : num;
        }
        return num;
    }

    private isNumberRegex(str: string): boolean {
        return /^-?\d*\.?\d+$/.test(str);
    }
}
