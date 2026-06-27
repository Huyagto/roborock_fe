# Media Performance Guidelines for Codex

Mục tiêu: tối ưu toàn bộ ảnh và video trong website để tránh giật, khựng, layout shift, drop frame và load chậm.

## 1. Vấn đề hiện tại

Trang đang có dấu hiệu bị giật khi map ảnh/video vào web. Performance local cho thấy:

- LCP tốt: khoảng `0.57s`
- CLS xấu: khoảng `0.46`
- LCP element đang là `img.logo-img`

Điều này nghĩa là video chưa chắc là nguyên nhân chính. Web đang bị **layout shift**: ảnh, logo, video hoặc section chưa được giữ kích thước cố định trước khi media load xong.

## 2. Nguyên tắc bắt buộc cho ảnh

Tất cả ảnh phải có kích thước rõ ràng ngay từ đầu.

### Nếu dùng thẻ `img`

Không viết:

```jsx
<img src="/images/logo.png" className="logo-img" />
```

Nên viết:

```jsx
<img
  src="/images/logo.png"
  className="logo-img"
  width="140"
  height="40"
  alt="Logo"
/>
```

CSS:

```css
.logo-img {
  width: 140px;
  height: 40px;
  object-fit: contain;
  display: block;
}
```

### Nếu dùng Next/Image

Nên dùng:

```jsx
import Image from "next/image";

<Image
  src="/images/logo.png"
  alt="Logo"
  width={140}
  height={40}
  priority
/>
```

Với ảnh hero hoặc ảnh lớn:

```jsx
<Image
  src="/images/hero.jpg"
  alt="Hero"
  fill
  priority
  sizes="100vw"
  className="hero-image"
/>
```

CSS cha phải có kích thước cố định:

```css
.hero-image-wrap {
  position: relative;
  width: 100%;
  height: 100vh;
  min-height: 640px;
  overflow: hidden;
}

.hero-image {
  object-fit: cover;
}
```

## 3. Nguyên tắc bắt buộc cho video

Video nền hero phải có container giữ layout cố định trước khi video load.

Component đề xuất:

```jsx
"use client";

import { useEffect, useRef } from "react";

const heroVideo = "/videos/roborock-hero.mp4";
const heroPoster = "/images/roborock-hero-poster.jpg";

export default function HomeSection() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const saveData = navigator.connection?.saveData;

    if (prefersReducedMotion || saveData) {
      video.pause();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio > 0.15) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: [0, 0.15, 0.6] }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      video.pause();
    };
  }, []);

  return (
    <section ref={sectionRef} className="hero-section" id="hero">
      <video
        ref={videoRef}
        className="hero-bg-video"
        muted
        loop
        playsInline
        preload="auto"
        poster={heroPoster}
        aria-hidden="true"
      >
        <source src={heroVideo} type="video/mp4" />
      </video>
    </section>
  );
}
```

CSS bắt buộc:

```css
.hero-section {
  position: relative;
  width: 100%;
  height: 100vh;
  min-height: 640px;
  overflow: hidden;
  background: #000;
  isolation: isolate;
}

.hero-bg-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transform: translateZ(0);
  backface-visibility: hidden;
}
```

## 4. Không được làm gây giật

Tránh các lỗi sau:

```jsx
window.addEventListener("scroll", () => {
  setScroll(window.scrollY);
});
```

Không update React state liên tục theo scroll. Nếu cần scroll animation, dùng `useRef`, `requestAnimationFrame`, hoặc thư viện như GSAP/Framer Motion đúng cách.

Không animate các thuộc tính nặng:

```css
top
left
width
height
filter
backdrop-filter
box-shadow lớn
```

Chỉ nên animate:

```css
transform
opacity
```

Ví dụ:

```css
.card-motion {
  transform: translate3d(0, 0, 0);
  will-change: transform, opacity;
}
```

Chỉ thêm `will-change` cho element thật sự đang animate. Không lạm dụng toàn site.

## 5. Chuẩn file ảnh

Ảnh nên tối ưu trước khi dùng:

- Logo/icon: SVG nếu có thể
- Ảnh sản phẩm: WebP hoặc AVIF
- Ảnh hero: WebP/AVIF/JPG tối ưu
- Không dùng PNG lớn nếu không cần trong suốt

Kích thước gợi ý:

- Logo: đúng kích thước render, ví dụ `140x40`
- Product card: khoảng `600x600` hoặc `800x800`
- Hero image: khoảng `1920x1080`
- Background phụ: khoảng `1280x720`

Dung lượng gợi ý:

- Logo SVG: càng nhỏ càng tốt
- Product image: `100KB - 300KB`
- Hero image: `300KB - 800KB`
- Background image: dưới `500KB` nếu có thể

## 6. Chuẩn file video

Video web nên dùng:

- Format: `.mp4`
- Codec: H.264
- FPS: `24fps`, `25fps`, hoặc `30fps`
- Hero video: `1920x1080` là đủ
- Background video phụ: `1280x720` là đủ
- Bitrate 1080p: khoảng `4-8 Mbps`
- Bitrate 720p: khoảng `2-4 Mbps`

Không nên dùng video quá nặng như:

- 4K nếu chỉ làm background
- ProRes
- DNxHD
- HEVC bitrate quá cao
- Video nhiều chục MB cho một section thường

## 7. Lazy load media

Ảnh/video ngoài màn hình đầu tiên không nên load hết ngay.

Với video chưa cần phát:

```jsx
<video preload="metadata" poster="/images/poster.jpg" />
```

Với ảnh không nằm đầu trang:

```jsx
<Image
  src="/images/product.jpg"
  alt="Product"
  width={600}
  height={600}
  loading="lazy"
/>
```

Ảnh/video quan trọng ở hero thì ưu tiên load:

```jsx
<Image priority />
```

hoặc video hero dùng poster nhẹ và container cố định.

## 8. Checklist Codex cần làm trong project

Codex hãy kiểm tra và refactor toàn bộ media theo checklist này:

1. Tìm tất cả thẻ `img`, `Image`, `video`, background image/video.
2. Set width/height cố định cho mọi ảnh thường.
3. Với `Next/Image`, thêm `width/height` hoặc `fill` + container có kích thước cố định.
4. Với logo `.logo-img`, bắt buộc set width, height, object-fit, display block.
5. Với hero video, dùng container `.hero-section` có `height: 100vh`, `min-height`, `overflow: hidden`.
6. Video background dùng `position:absolute`, `inset:0`, `width:100%`, `height:100%`, `object-fit:cover`.
7. Không autoplay nhiều video cùng lúc. Chỉ play video khi section vào viewport bằng `IntersectionObserver`.
8. Video ngoài viewport phải pause.
9. Không dùng scroll listener setState liên tục.
10. Không animate `top`, `left`, `width`, `height`, `filter`, `backdrop-filter`, `box-shadow` lớn.
11. Chuyển animation sang `transform` và `opacity`.
12. Kiểm tra CLS sau khi sửa. Mục tiêu CLS dưới `0.1`.
13. Kiểm tra LCP sau khi sửa. Mục tiêu LCP dưới `2.5s`.
14. Kiểm tra FPS khi scroll. Mục tiêu không drop frame rõ rệt.

## 9. Mục tiêu sau khi refactor

Sau khi hoàn thành, website phải đạt:

- Không còn nhảy layout khi load ảnh/video
- CLS dưới `0.1`
- Video hero chạy mượt hơn
- Ảnh không làm trang bị đẩy layout
- Không load media ngoài viewport quá sớm
- Animation không gây re-render React liên tục
- Giao diện vẫn giữ đúng design hiện tại

