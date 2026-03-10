import { Container, Text, TextStyle } from 'pixi.js';
import type { LyricsConfig } from '../../types';

export class LyricsLayer {
  readonly container = new Container();
  private textObject: Text | null = null;
  private width = 1920;
  private height = 1080;

  apply(config: LyricsConfig | null): void {
    if (!config || !config.text) {
      this.container.visible = false;
      return;
    }
    this.container.visible = true;

    const wrapWidth = this.width - config.padding * 2;

    if (!this.textObject) {
      this.textObject = new Text({
        text: config.text,
        style: this.createStyle(config, wrapWidth),
      });
      this.container.addChild(this.textObject);
    } else {
      this.textObject.text = config.text;
      this.textObject.style = this.createStyle(config, wrapWidth);
    }

    this.positionText(config);
  }

  resize(w: number, h: number): void {
    this.width = w;
    this.height = h;
    // Reposition if text exists
    if (this.textObject && this.textObject.visible) {
      const style = this.textObject.style as TextStyle;
      style.wordWrapWidth = this.width - 120; // default padding
    }
  }

  private createStyle(config: LyricsConfig, wrapWidth: number): TextStyle {
    return new TextStyle({
      fontFamily: config.fontFamily,
      fontSize: config.fontSize,
      fill: config.color,
      align: config.align,
      wordWrap: true,
      wordWrapWidth: wrapWidth,
      lineHeight: config.lineHeight,
      ...(config.dropShadow
        ? {
            dropShadow: {
              color: config.shadowColor,
              blur: config.shadowBlur,
              distance: 3,
              angle: Math.PI / 4,
            },
          }
        : {}),
    });
  }

  private positionText(config: LyricsConfig): void {
    if (!this.textObject) return;

    // Horizontal centering based on align
    switch (config.align) {
      case 'left':
        this.textObject.anchor.set(0, 0.5);
        this.textObject.x = config.padding;
        break;
      case 'right':
        this.textObject.anchor.set(1, 0.5);
        this.textObject.x = this.width - config.padding;
        break;
      case 'center':
      default:
        this.textObject.anchor.set(0.5, 0.5);
        this.textObject.x = this.width / 2;
        break;
    }

    // Vertical position
    switch (config.verticalAlign) {
      case 'top':
        this.textObject.anchor.y = 0;
        this.textObject.y = config.padding;
        break;
      case 'bottom':
        this.textObject.anchor.y = 1;
        this.textObject.y = this.height - config.padding;
        break;
      case 'center':
      default:
        this.textObject.anchor.y = 0.5;
        this.textObject.y = this.height / 2;
        break;
    }
  }

  destroy(): void {
    if (this.textObject) {
      this.textObject.destroy();
      this.textObject = null;
    }
    this.container.destroy({ children: true });
  }
}
