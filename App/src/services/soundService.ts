import { Vibration, Platform } from 'react-native';

const INCOMING_RING_ASSET = require('../../assets/sounds/incoming_ring.wav');
const RINGBACK_ASSET = require('../../assets/sounds/ringback.wav');
const CALL_END_ASSET = require('../../assets/sounds/call_end.wav');

// Lazily and safely load expo-audio so app will never crash if native module is absent
let _audioModule: any = undefined;
function getAudioModule(): any {
  if (_audioModule === undefined) {
    try {
      _audioModule = require('expo-audio');
    } catch (e) {
      console.warn('expo-audio native module is not available in this environment:', e);
      _audioModule = null;
    }
  }
  return _audioModule;
}

class SoundManager {
  private currentMode: 'ringback' | 'incoming' | 'end' | null = null;
  private currentPlayer: any = null;

  private async stopCurrentPlayer() {
    if (this.currentPlayer) {
      try {
        if (typeof this.currentPlayer.pause === 'function') {
          this.currentPlayer.pause();
        }
        if (typeof this.currentPlayer.remove === 'function') {
          this.currentPlayer.remove();
        }
      } catch (err) {
        // Ignored
      }
      this.currentPlayer = null;
    }
  }

  private async playSoundAsset(asset: any, isLooping = false, volume = 1.0) {
    await this.stopCurrentPlayer();

    const audio = getAudioModule();
    if (audio?.createAudioPlayer) {
      try {
        const player = audio.createAudioPlayer(asset);
        if (player) {
          player.loop = isLooping;
          player.volume = volume;
          player.play();
          this.currentPlayer = player;
        }
      } catch (err) {
        console.warn('SoundManager play error:', err);
      }
    }
  }

  /**
   * Outgoing ringback tone: Signals caller that the call is ringing
   */
  async playRingback() {
    if (this.currentMode === 'ringback') return;
    await this.stopAll();
    this.currentMode = 'ringback';
    await this.playSoundAsset(RINGBACK_ASSET, true, 0.85);
  }

  /**
   * Incoming ringtone: Plays phone audio ringtone and vibrates in cadence
   */
  async playIncomingRingtone() {
    if (this.currentMode === 'incoming') return;
    await this.stopAll();
    this.currentMode = 'incoming';

    try {
      if (Platform.OS !== 'web') {
        Vibration.vibrate([0, 1000, 600, 1000, 600], true);
      }
    } catch {}

    await this.playSoundAsset(INCOMING_RING_ASSET, true, 1.0);
  }

  /**
   * Call end tone: Beeps and vibrates briefly when call hangs up, declines, or misses
   */
  async playCallEnd() {
    await this.stopAll();
    this.currentMode = 'end';

    try {
      if (Platform.OS !== 'web') {
        Vibration.vibrate(200);
      }
    } catch {}

    await this.playSoundAsset(CALL_END_ASSET, false, 0.8);
  }

  /**
   * Stops all active ringtones, sounds, and vibrations
   */
  async stopAll() {
    try {
      if (Platform.OS !== 'web') {
        Vibration.cancel();
      }
    } catch {}

    await this.stopCurrentPlayer();
    this.currentMode = null;
  }
}

export const soundManager = new SoundManager();
