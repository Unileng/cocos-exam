/*
请仔细观察根目录中提供的知名消除游戏 Candy Crush 录屏中，选关界面对话框 Play 按钮的动画效果，请复刻这一效果，使用代码实现或者 Animation 均可，动画包括：
- 按钮出现
- 按钮按下
- 按钮弹起
*/

const { ccclass, property } = cc._decorator;

@ccclass
export default class Q3 extends cc.Component {
    @property(cc.Node)
    private playNode: cc.Node = null;

    private duration = 0.6;
    private strength = 0.3;

    private isPressed = false;

    onLoad() {

        // 添加所有触摸事件
        this.playNode.on(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.playNode.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.playNode.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);

    }

    onTouchStart(event: cc.Event.EventTouch) {
        this.isPressed = true;
        this.playNode.children[0].color = cc.color().fromHEX("#919191");
        this.btnPressAni()
    }

    onTouchEnd(event: cc.Event.EventTouch) {
        if(this.isPressed){
            this.isPressed = false;
            this.playNode.children[0].color = cc.color().fromHEX("#ffffff");
            this.btnCancelAni();
        }
    }

    private onShowBtnClick(event, data) {
        // TODO: 请在此处开始作答
        this.showAni();
    }

    private btnPressAni(): void {
        this.playNode.stopAllActions();
        this.playNode.scale = 1;
        cc.tween(this.playNode)
            .to(this.duration * 0.2, { scale: 0.8 })
            .start();
    }

    private btnCancelAni(): void {
        this.playNode.stopAllActions();
        this.playNode.scale = 1.2;
        cc.tween(this.playNode)
            .to(this.duration * 0.2, { scale: 1 })
            .start();
    }

    private showAni(): void {
        this.playNode.stopAllActions();
        this.playNode.scale = 0;
        cc.tween(this.playNode)
            .to(this.duration * 0.2, { scaleX: 1 + this.strength, scaleY: 1 + this.strength })
            .to(this.duration * 0.3, { scaleX: 1, scaleY: 1 - this.strength * 0.6 })
            .to(this.duration * 0.3, { scaleY: 1 + this.strength * 0.36 })
            .to(this.duration * 0.1, { scaleY: 1 - this.strength * 0.1 })
            .to(this.duration * 0.1, { scaleY: 1 + this.strength * 0.1 })
            .to(this.duration * 0.1, { scaleY: 1 })
            .start();
    }
}
