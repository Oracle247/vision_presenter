import { Container, Text, TextStyle } from 'pixi.js';
import type { OverlayConfig } from '../../types';
import { formatTime } from '../../utils/formatting';

export class OverlayLayer {
  readonly container = new Container();
  private timerText: Text | null = null;
  private width = 1920;
  private height = 1080;
  private config: OverlayConfig | null = null;

  apply(config: OverlayConfig | null): void {
    this.config = config;

    if (!config) {
      this.container.visible = false;
      return;
    }
    this.container.visible = true;

    // Timer text
    if (config.showTimer) {
      if (!this.timerText) {
        this.timerText = new Text({
          text: '00:00',
          style: new TextStyle({
            fontFamily: 'Arial',
            fontSize: config.timerFontSize,
            fill: config.timerColor,
            fontWeight: 'bold',
            dropShadow: {
              color: '#000000',
              blur: 8,
              distance: 2,
              angle: Math.PI / 4,
            },
          }),
        });
        this.timerText.anchor.set(0.5);
        this.container.addChild(this.timerText);
      } else {
        (this.timerText.style as TextStyle).fontSize = config.timerFontSize;
        (this.timerText.style as TextStyle).fill = config.timerColor;
      }
      this.positionTimer(config);
      this.timerText.visible = true;
    } else if (this.timerText) {
      this.timerText.visible = false;
    }
  }

  /** Called on each timer sync event to update the displayed time */
  updateTimer(remainingMs: number, isRunning: boolean): void {
    if (!this.timerText || !this.config?.showTimer) return;

    this.timerText.text = formatTime(remainingMs);

    // Flash red when under 30 seconds and running
    if (isRunning && remainingMs > 0 && remainingMs <= 30000) {
      const flash = Math.floor(remainingMs / 500) % 2 === 0;
      (this.timerText.style as TextStyle).fill = flash ? '#ff3333' : this.config.timerColor;
    } else {
      (this.timerText.style as TextStyle).fill = this.config.timerColor;
    }
  }

  resize(w: number, h: number): void {
    this.width = w;
    this.height = h;
    if (this.config) {
      this.positionTimer(this.config);
    }
  }

  private positionTimer(config: OverlayConfig): void {
    if (!this.timerText) return;

    switch (config.timerPosition) {
      case 'top-center':
        this.timerText.position.set(this.width / 2, 60);
        break;
      case 'bottom-center':
        this.timerText.position.set(this.width / 2, this.height - 60);
        break;
      case 'center':
        this.timerText.position.set(this.width / 2, this.height / 2);
        break;
    }
  }

  destroy(): void {
    if (this.timerText) {
      this.timerText.destroy();
      this.timerText = null;
    }
    this.container.destroy({ children: true });
  }
}
