(() => {
  let isEnabled = true;
  let processedVideos = new WeakSet();
  let currentVideo = null;
  let domObserver = null;
  let scrollDelay = 500;
  let facebookScrollMethod = 'keyboard';
  let youtubeScrollMethod = 'keyboard';

  function isReelsPage() {
    return (
      window.location.pathname.includes("/reel/") ||
      window.location.pathname.includes("/reels/") ||
      window.location.search.includes("reels_video_id") ||
      !!document.querySelector('div[aria-label="Reels"], div[aria-label="Thước phim"]')
    );
  }

  function isShortsPage() {
    return window.location.pathname.includes("/shorts/");
  }

  function isVideoPage() {
    return isReelsPage() || isShortsPage();
  }

  function scrollToNextReel() {
    if (isShortsPage()) {
      scrollYouTubeShorts();
    } else if (isReelsPage()) {
      scrollFacebookReels();
    }
  }

  function scrollFacebookReels() {
    if (facebookScrollMethod === 'click' || facebookScrollMethod === 'keyboard') {
      const nextButton = document.querySelector('div[aria-label="Next items"], div[aria-label="Next card"], div[aria-label="Tiếp theo"], div[aria-label="Thước phim tiếp theo"], div[aria-label="Đối tượng tiếp theo"]');
      if (nextButton) {
        nextButton.click();
        return;
      }
    }

    if (facebookScrollMethod === 'scroll') {
      const reelContainer = document.querySelector('div[role="main"] div[aria-label="Reels"]') || window;
      reelContainer.scrollBy({
        top: window.innerHeight,
        behavior: 'smooth'
      });
    } else {
      const event = new KeyboardEvent("keydown", {
        key: "ArrowDown",
        code: "ArrowDown",
        keyCode: 40,
        which: 40,
        bubbles: true,
        cancelable: true,
      });
      document.dispatchEvent(event);
    }
  }

  function scrollYouTubeShorts() {
    if (youtubeScrollMethod === 'click') {
      const nextButton = document.querySelector('button[aria-label="Next video"], #navigation-button-down button');
      if (nextButton) {
        nextButton.click();
        return;
      }
    }

    if (youtubeScrollMethod === 'scroll') {
      const shortsContainer = document.querySelector('ytd-shorts');
      if (shortsContainer) {
        shortsContainer.scrollBy({
          top: window.innerHeight,
          behavior: 'smooth'
        });
      } else {
        window.scrollBy({
          top: window.innerHeight,
          behavior: 'smooth'
        });
      }
    } else {
      const shortsContainer = document.querySelector('ytd-shorts');
      if (shortsContainer) {
        const event = new KeyboardEvent("keydown", {
          key: "ArrowDown",
          code: "ArrowDown",
          keyCode: 40,
          which: 40,
          bubbles: true,
          cancelable: true,
        });
        shortsContainer.dispatchEvent(event);
      } else {
        document.dispatchEvent(new KeyboardEvent("keydown", {
          key: "ArrowDown",
          code: "ArrowDown",
          keyCode: 40,
          which: 40,
          bubbles: true,
          cancelable: true,
        }));
      }
    }
  }

  function handleLike(video) {
    if (!doubleClickLikeEnabled || !video) return;

    if (isReelsPage()) {
      const container = video.closest('.x1qjc9v5') || video.closest('.x1cy8zhl') || video.closest('[role="main"]');
      const fbLikeButton = container?.querySelector('[aria-label="Like"], [aria-label="Thích"], [aria-label="Unlike"], [aria-label="Bỏ thích"], [aria-label="Remove Like"]');
      if (fbLikeButton) {
        fbLikeButton.click();
        showLikeAnimation(video);
      }
    } else if (isShortsPage()) {
      const container = video.closest('ytd-reel-video-renderer');
      const ytLikeButton = container?.querySelector('button[aria-label*="like this video"], button[aria-label*="thích video này"], button[aria-label*="unlike this video"], button[aria-label*="bỏ thích video này"], #like-button button');
      if (ytLikeButton) {
        ytLikeButton.click();
        showLikeAnimation(video);
      }
    }
  }

  function showLikeAnimation(video) {
    if (!video) return;

    const container = video.parentElement;
    if (getComputedStyle(container).position === 'static') {
      container.style.position = 'relative';
    }

    const overlay = document.createElement('div');
    overlay.innerHTML = '❤️';
    overlay.style.position = 'absolute';
    overlay.style.left = '50%';
    overlay.style.top = '50%';
    overlay.style.transform = 'translate(-50%, -50%) scale(0)';
    overlay.style.fontSize = '80px';
    overlay.style.zIndex = '10000';
    overlay.style.pointerEvents = 'none';
    overlay.style.textShadow = '0 0 20px rgba(0,0,0,0.3)';
    overlay.style.transition = 'all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)';

    container.appendChild(overlay);

    requestAnimationFrame(() => {
      overlay.style.transform = 'translate(-50%, -50%) scale(1.8)';
      setTimeout(() => {
        overlay.style.opacity = '0';
        overlay.style.transform = 'translate(-50%, -50%) scale(2.5)';
      }, 100);

      setTimeout(() => {
        overlay.remove();
      }, 700);
    });
  }

  function attachVideoListener(video) {
    if (processedVideos.has(video)) return;

    processedVideos.add(video);
    currentVideo = video;

    video.addEventListener("ended", () => {
      if (!isEnabled || !isVideoPage()) return;
      if (video !== currentVideo) return;

      // Với YouTube Shorts, loop = true nên ended không bắn, nhưng ta vẫn giữ để fallback
      setTimeout(() => {
        scrollToNextReel();
      }, scrollDelay);
    });

    // Theo dõi tiến trình để xử lý video loop (đặc biệt là YouTube Shorts)
    video.addEventListener("timeupdate", () => {
      if (!isEnabled || !isVideoPage() || video !== currentVideo) return;

      // Nếu video đang loop và đã đến sát nút kết thúc (còn 0.5 giây)
      if (video.loop && video.currentTime > video.duration - 0.5 && video.duration > 0) {
        // Đánh dấu để tránh scroll liên tục trong 0.5s cuối
        if (!video._isScrolling) {
          video._isScrolling = true;
          setTimeout(() => {
            scrollToNextReel();
            setTimeout(() => { video._isScrolling = false; }, 2000);
          }, scrollDelay);
        }
      }
    });

    video.addEventListener("play", () => {
      currentVideo = video;
    });
  }

  function observeVideos() {
    const videos = document.querySelectorAll("video");
    videos.forEach((video) => attachVideoListener(video));
  }

  function startObserving() {
    if (domObserver) return;

    domObserver = new MutationObserver((mutations) => {
      if (!isVideoPage()) return;

      for (const mutation of mutations) {
        if (mutation.addedNodes.length) {
          observeVideos();
        }
      }
    });

    if (document.body) {
      domObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }
  }

  // Keyboard shortcut listener
  document.addEventListener("keydown", (e) => {
    if (!isVideoPage()) return;

    // Ignore if user is typing in an input field
    const activeElement = document.activeElement;
    const isTyping = activeElement.tagName === "INPUT" ||
      activeElement.tagName === "TEXTAREA" ||
      activeElement.isContentEditable;

    if (isTyping) return;

    // Press 'Z' to Like
    if (e.key.toLowerCase() === 'z') {
      if (currentVideo) {
        handleLike(currentVideo);
      } else {
        // Fallback: try to find the video in the middle of the screen
        const video = document.querySelector('video'); // Better to use logic to find active video
        if (video) handleLike(video);
      }
    }
  });

  function init() {
    if (isVideoPage()) {
      observeVideos();
      startObserving();
    }
  }

  chrome.storage.sync.get(["autoScrollEnabled", "scrollDelay", "facebookScrollMethod", "youtubeScrollMethod"], (result) => {
    isEnabled = result.autoScrollEnabled !== false;
    scrollDelay = result.scrollDelay || 500;
    facebookScrollMethod = result.facebookScrollMethod || 'click'; // Mặc định chuyển sang click cho FB
    youtubeScrollMethod = result.youtubeScrollMethod || 'keyboard';
    init();
  });

  chrome.storage.onChanged.addListener((changes) => {
    if (changes.autoScrollEnabled) {
      isEnabled = changes.autoScrollEnabled.newValue;
    }
    if (changes.scrollDelay) {
      scrollDelay = changes.scrollDelay.newValue;
    }
    if (changes.facebookScrollMethod) {
      facebookScrollMethod = changes.facebookScrollMethod.newValue;
    }
    if (changes.youtubeScrollMethod) {
      youtubeScrollMethod = changes.youtubeScrollMethod.newValue;
    }
  });

  const urlObserver = new MutationObserver(() => {
    if (isVideoPage()) {
      observeVideos();
      startObserving();
    }
  });

  if (document.querySelector("title")) {
    urlObserver.observe(document.querySelector("title"), {
      childList: true,
      subtree: true,
    });
  }
})();
