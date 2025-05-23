import { v4 as uuidv4 } from 'uuid';
import { sendAnalyticsEvent } from './analytics';

class AnalyticsBatcher {
  constructor() {
    this.eventsBatch = [];
    this.flushInterval = 5000; // 5 seconds
    this.isPlaying = false;
    this.flushTimer = null;
    this.videoPlayId = null;
    this.videoUniqueId = null;
    this.lastPlaybackTime = 0;
    this.sessionId = sessionStorage.getItem("app_session_id") || uuidv4();
    sessionStorage.setItem("app_session_id", this.sessionId);
    this.totalWatchTime = 0;
    this.lastWatchTimeUpdate = 0;
    this.player = null;
  }

  init(videoPlayId, videoUniqueId, videoTitle, videoDuration, player) {
    this.videoPlayId = videoPlayId || uuidv4();
    this.videoUniqueId = videoUniqueId;
    this.videoTitle = videoTitle;
    this.videoDuration = videoDuration;
    this.player = player;
    this.startFlushTimer();
    sessionStorage.setItem("video_play_id", this.videoPlayId);
  }

  addEvent(eventType, additionalData = {}) {
    const event = {
      ...this.getBaseEvent(),
      event_type: eventType,
      ...additionalData
    };

    if (eventType === 'VIDEO_PLAY' || eventType === 'VIDEO_PAUSE') {
      this.eventsBatch.push(event);
      this.isPlaying = eventType === 'VIDEO_PLAY';
    }
    else if (eventType === 'VIDEO_ENDED' || eventType === 'VIDEO_ENDSESSION') {
      this.flushEvents([event]);
    }
  }

  handleTimeUpdate() {
    if (!this.player) return;
    
    const currentTime = this.player.currentTime();
    if (this.isPlaying) {
      const timeDiff = currentTime - this.lastPlaybackTime;
      if (timeDiff > 0 && timeDiff < 5) {
        this.totalWatchTime += timeDiff;
      }
    }
    this.lastPlaybackTime = currentTime;
    this.isPlaying = !this.player.paused();
  }

  getBaseEvent() {
    return {
      app: "LGTV",
      app_session_id: this.sessionId,
      video_play_id: this.videoPlayId,
      video_unique_id: this.videoUniqueId,
      video_title: this.videoTitle,
      video_duration: Math.floor(this.videoDuration),
      playback_seconds: Math.floor(this.lastPlaybackTime),
      captured_at: new Date().toISOString(),
      cumulative_watch_time: Math.floor(this.totalWatchTime)
    };
  }

  startFlushTimer() {
    this.flushTimer = setInterval(() => {
      if (this.isPlaying && this.eventsBatch.length > 0) {
        const timeUpdateEvent = {
          ...this.getBaseEvent(),
          event_type: "VIDEO_TIMEUPDATE"
        };
        this.eventsBatch.push(timeUpdateEvent);
        this.flushEvents([...this.eventsBatch]);
        this.eventsBatch = [];
      }
    }, this.flushInterval);
  }

  flushEvents(events) {
    if (events.length > 0) {
      sendAnalyticsEvent("v", events);
    }
  }

  destroy() {
    clearInterval(this.flushTimer);
    if (this.eventsBatch.length > 0) {
      this.flushEvents(this.eventsBatch);
    }
    sessionStorage.removeItem("video_play_id");
  }
}

export const analyticsBatcher = new AnalyticsBatcher();