import { Container, Text, TextStyle } from 'pixi.js';
import type { LyricsConfig } from '../../types';

export class LyricsLayer {
  readonly container = new Container();
  private textObject: Text | null = null;
  private refObject: Text | null = null;
  private lastConfig: LyricsConfig | null = null;
  private width = 1920;
  private height = 1080;

  apply(config: LyricsConfig | null): void {
    if (!config || !config.text) {
      this.container.visible = false;
      this.lastConfig = null;
      return;
    }
    this.container.visible = true;
    this.lastConfig = config;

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
    this.applyReference(config);
  }

  resize(w: number, h: number): void {
    this.width = w;
    this.height = h;
    if (this.textObject && this.lastConfig) {
      const wrapWidth = this.width - this.lastConfig.padding * 2;
      this.textObject.style = this.createStyle(this.lastConfig, wrapWidth);
      this.positionText(this.lastConfig);
      this.applyReference(this.lastConfig);
    }
  }

  private applyReference(config: LyricsConfig): void {
    if (!config.reference) {
      if (this.refObject) this.refObject.visible = false;
      return;
    }

    const refFontSize = Math.round(config.fontSize * 0.45);

    const refStyle = new TextStyle({
      fontFamily: config.fontFamily,
      fontSize: refFontSize,
      fill: config.color,
      align: 'center',
      fontStyle: 'italic',
      ...(config.dropShadow
        ? {
            dropShadow: {
              color: config.shadowColor,
              blur: config.shadowBlur * 0.6,
              distance: 2,
              angle: Math.PI / 4,
            },
          }
        : {}),
    });

    if (!this.refObject) {
      this.refObject = new Text({
        text: config.reference,
        style: refStyle,
      });
      this.refObject.anchor.set(0.5, 1);
      this.container.addChild(this.refObject);
    } else {
      this.refObject.text = config.reference;
      this.refObject.style = refStyle;
    }

    this.refObject.visible = true;
    this.refObject.x = this.width / 2;
    this.refObject.y = this.height - config.padding * 0.6;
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
    if (this.refObject) {
      this.refObject.destroy();
      this.refObject = null;
    }
    this.container.destroy({ children: true });
  }
}
