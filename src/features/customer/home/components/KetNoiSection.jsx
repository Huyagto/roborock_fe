'use client';
import { useState } from 'react';
import { contactFormSchema } from "@/features/customer/contact/logic/model/contactSchema";

export default function KetNoiSection() {
  const [form, setForm] = useState({ name: '', email: '', comment: '' });
  const [error, setError] = useState('');

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const result = contactFormSchema.safeParse(form);
    if (!result.success) return setError(result.error.issues[0]?.message || 'Dữ liệu không hợp lệ.');
    setError('');
  }

  return (
    <section className="connect-section" id="lien-he">
      <div className="connect-inner">

        <div className="connect-header">
          <p className="connect-eyebrow">Roborock Vietnam</p>
          <h2 className="connect-heading">Kết Nối Cùng Chúng Tôi</h2>
        </div>

        <div className="connect-info">
          <p className="connect-company-name">
            CÔNG TY TNHH THIẾT BỊ THÔNG MINH O-TECH VIỆT NAM - Nhà Phân Phối Độc Quyền Tại Việt Nam.
          </p>

          <ul className="connect-detail-list">
            <li>Địa chỉ: Tầng 7, Tòa nhà UOA, Số 6 Đ. Tân Trào, Phường Tân Mỹ, TP. Hồ Chí Minh</li>
            <li>
              Hotline:{' '}
              <a href="tel:1900633353" className="connect-link">1900 633353</a>
            </li>
            <li>
              Email:{' '}
              <a href="mailto:service@o-tech.com.vn" className="connect-link">service@o-tech.com.vn</a>
            </li>
          </ul>

          <p className="connect-store-heading">ROBOROCK FLAGSHIP STORE TẠI THÀNH PHỐ HỒ CHÍ MINH</p>
          <ul className="connect-detail-list">
            <li>Địa chỉ: Lô B5-B6, Đ. Nguyễn Hữu Thọ, Khu dân cư Kim Sơn, Phường Tân Hưng, TP. Hồ Chí Minh</li>
            <li>
              Hotline:{' '}
              <a href="tel:1900633353" className="connect-link">1900 633353</a>
            </li>
          </ul>

          <p className="connect-store-heading">ROBOROCK FLAGSHIP STORE TẠI THÀNH PHỐ HÀ NỘI</p>
          <ul className="connect-detail-list">
            <li>Địa chỉ: 193 + 195 Khuất Duy Tiến, Phường Đại Mỗ, TP. Hà Nội</li>
            <li>
              Hotline:{' '}
              <a href="tel:1900633353" className="connect-link">1900 633353</a>
            </li>
          </ul>
        </div>

        <form className="connect-form" onSubmit={handleSubmit} noValidate>
          <div className="connect-form-row">
            <input
              className="connect-input"
              type="text"
              name="name"
              placeholder="Tên"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
            />
            <input
              className="connect-input"
              type="email"
              name="email"
              placeholder="E-mail"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
          </div>

          <textarea
            className="connect-textarea"
            name="comment"
            placeholder="Bình luận"
            rows={5}
            value={form.comment}
            onChange={handleChange}
          />

          <button type="submit" className="connect-submit-btn">Gửi</button>
          {error ? <p role="alert">{error}</p> : null}

          <p className="connect-captcha-notice">
            Trang web này được bảo vệ bằng hCaptcha. Ngoài ra, cũng áp dụng{' '}
            <a href="https://www.hcaptcha.com/privacy" className="connect-captcha-link" target="_blank" rel="noopener noreferrer">
              Chính sách Quyền riêng tư
            </a>{' '}
            và{' '}
            <a href="https://www.hcaptcha.com/terms" className="connect-captcha-link" target="_blank" rel="noopener noreferrer">
              Điều khoản Dịch vụ
            </a>{' '}
            của hCaptcha.
          </p>
        </form>

      </div>
    </section>
  );
}
