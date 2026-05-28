document.addEventListener('DOMContentLoaded', function() {
  initLazyLoad();
  initSearch();
  initSmoothScroll();
  initImageHoverEffect();
});

function initLazyLoad() {
  const lazyImages = document.querySelectorAll('img[data-src]');
  
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.classList.remove('lazy-image');
        img.classList.add('loaded');
        observer.unobserve(img);
      }
    });
  }, {
    rootMargin: '50px',
    threshold: 0.1
  });

  lazyImages.forEach(img => {
    imageObserver.observe(img);
  });
}

function initSearch() {
  const searchInput = document.querySelector('.search-box input');
  const searchButton = document.querySelector('.search-box button');
  
  if (searchInput && searchButton) {
    searchButton.addEventListener('click', function() {
      const query = searchInput.value.trim();
      if (query) {
        alert('搜索功能：正在搜索 "' + query + '"...');
      }
    });
    
    searchInput.addEventListener('keyup', function(e) {
      if (e.key === 'Enter') {
        const query = searchInput.value.trim();
        if (query) {
          alert('搜索功能：正在搜索 "' + query + '"...');
        }
      }
    });
  }
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth'
        });
      }
    });
  });
}

function initImageHoverEffect() {
  const images = document.querySelectorAll('img');
  
  images.forEach(img => {
    img.addEventListener('mouseenter', function() {
      this.style.transform = 'scale(1.05)';
    });
    
    img.addEventListener('mouseleave', function() {
      this.style.transform = 'scale(1)';
    });
  });
}

function debounce(func, wait) {
  let timeout;
  return function() {
    const context = this;
    const args = arguments;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), wait);
  };
}

function throttle(func, limit) {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

const handleResize = debounce(function() {
  console.log('Window resized');
}, 250);

const handleScroll = throttle(function() {
  const header = document.querySelector('header');
  if (header) {
    if (window.scrollY > 50) {
      header.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    } else {
      header.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
    }
  }
}, 100);

window.addEventListener('resize', handleResize);
window.addEventListener('scroll', handleScroll);

const scrollTopBtn = document.createElement('button');
scrollTopBtn.id = 'scrollTopBtn';
scrollTopBtn.innerHTML = '↑';
scrollTopBtn.style.cssText = `
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 50px;
  height: 50px;
  background: #c41e3a;
  color: white;
  border: none;
  border-radius: 50%;
  font-size: 20px;
  cursor: pointer;
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s ease;
  z-index: 1000;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
`;

scrollTopBtn.addEventListener('click', function() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
});

scrollTopBtn.addEventListener('mouseenter', function() {
  this.style.background = '#a01830';
});

scrollTopBtn.addEventListener('mouseleave', function() {
  this.style.background = '#c41e3a';
});

document.body.appendChild(scrollTopBtn);

const handleScrollTopBtn = throttle(function() {
  if (window.scrollY > 300) {
    scrollTopBtn.style.opacity = '1';
    scrollTopBtn.style.visibility = 'visible';
  } else {
    scrollTopBtn.style.opacity = '0';
    scrollTopBtn.style.visibility = 'hidden';
  }
}, 100);

window.addEventListener('scroll', handleScrollTopBtn);

function highlightSearchTerm() {
  const urlParams = new URLSearchParams(window.location.search);
  const searchTerm = urlParams.get('q');
  
  if (searchTerm) {
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    const articleContent = document.querySelector('.article-content');
    
    if (articleContent) {
      articleContent.innerHTML = articleContent.innerHTML.replace(
        regex,
        '<mark style="background-color: #ffff00; color: #333;">$1</mark>'
      );
    }
  }
}

highlightSearchTerm();

function addShareButtons() {
  const articleTitle = document.querySelector('.article-title');
  const currentUrl = window.location.href;
  
  if (articleTitle) {
    const shareContainer = document.createElement('div');
    shareContainer.className = 'share-buttons';
    shareContainer.innerHTML = `
      <span>分享：</span>
      <button class="share-btn" data-platform="wechat">微信</button>
      <button class="share-btn" data-platform="weibo">微博</button>
      <button class="share-btn" data-platform="qq">QQ</button>
    `;
    
    shareContainer.style.cssText = `
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 15px 0;
      border-top: 1px solid #eee;
      border-bottom: 1px solid #eee;
      margin: 20px 0;
    `;
    
    const articleMeta = document.querySelector('.article-meta');
    articleMeta.parentNode.insertBefore(shareContainer, articleMeta.nextSibling);
    
    const shareButtons = document.querySelectorAll('.share-btn');
    shareButtons.forEach(btn => {
      btn.style.cssText = `
        padding: 6px 12px;
        background: #f5f5f5;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 14px;
        transition: all 0.3s ease;
      `;
      
      btn.addEventListener('mouseenter', function() {
        this.style.background = '#c41e3a';
        this.style.color = 'white';
      });
      
      btn.addEventListener('mouseleave', function() {
        this.style.background = '#f5f5f5';
        this.style.color = '#333';
      });
      
      btn.addEventListener('click', function() {
        const platform = this.dataset.platform;
        let shareUrl = '';
        
        switch(platform) {
          case 'wechat':
            shareUrl = `https://share.wechat.com/?title=${encodeURIComponent(articleTitle.textContent)}&url=${encodeURIComponent(currentUrl)}`;
            break;
          case 'weibo':
            shareUrl = `https://service.weibo.com/share/share.php?title=${encodeURIComponent(articleTitle.textContent)}&url=${encodeURIComponent(currentUrl)}`;
            break;
          case 'qq':
            shareUrl = `https://connect.qq.com/widget/shareqq/index.html?title=${encodeURIComponent(articleTitle.textContent)}&url=${encodeURIComponent(currentUrl)}`;
            break;
        }
        
        alert('分享到' + this.textContent + '功能已触发！');
      });
    });
  }
}

addShareButtons();