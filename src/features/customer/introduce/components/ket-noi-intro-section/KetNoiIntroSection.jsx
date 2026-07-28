'use client';
import { useState } from 'react';
import styles from '../../styles/ket-noi-intro-section/KetNoiIntroSection.module.css';
import { contactFormSchema } from "@/features/customer/contact/logic/model/contactSchema";

export default function KetNoiIntroSection() {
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
    <section className={styles.section}>
      <div className={styles.pageWidth}>
        <div className={styles.titleWrapper}>
          <div className={styles.headerGroup}>
            <p className={styles.eyebrow}>Roborock Vietnam</p>
            <h2 className={styles.heading}>Kết Nối Cùng Chúng Tôi</h2>
            <div className={styles.description}>
              <p className={styles.companyName}>
                CÔNG TY TNHH THIẾT BỊ THÔNG MINH O-TECH VIỆT NAM - Nhà Phân Phối Độc Quyền Tại Việt Nam
              </p>
              <ul className={styles.contactList}>
                <li>Địa chỉ: Tầng 7, Tòa nhà UOA, Số 6 Đ. Tân Trào, Phường Tân Mỹ, TP. Hồ Chí Minh</li>
                <li>
                  Hotline:{' '}
                  <a href="tel:1900633353" className={styles.contactLink}>1900 633353</a>
                </li>
                <li>
                  Email:{' '}
                  <a href="mailto:service@o-tech.com.vn" className={styles.contactLink}>service@o-tech.com.vn</a>
                </li>
                <li>
                  Zalo OA:{' '}
                  <a href="https://zalo.me/otechvietnam" className={styles.contactLink} target="_blank" rel="noopener noreferrer">OTech VietNam</a>
                </li>
                <li>
                  Facebook:{' '}
                  <a href="https://facebook.com/roborockvietnam" className={styles.contactLink} target="_blank" rel="noopener noreferrer">Roborock Vietnam</a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.formRow}>
            <input
              className={styles.input}
              type="text"
              name="name"
              placeholder="Tên"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
            />
            <input
              className={styles.input}
              type="email"
              name="email"
              placeholder="E-mail"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
          </div>
          <textarea
            className={styles.textarea}
            name="comment"
            placeholder="Bình luận"
            rows={5}
            value={form.comment}
            onChange={handleChange}
          />
          <button type="submit" className={styles.submitBtn}>Gửi</button>
          {error ? <p role="alert">{error}</p> : null}
          <p className={styles.captchaNotice}>
            Trang web này được bảo vệ bằng hCaptcha. Ngoài ra, cũng áp dụng{' '}
            <a href="https://www.hcaptcha.com/privacy" className={styles.captchaLink} target="_blank" rel="noopener noreferrer">
              Chính sách Quyền riêng tư
            </a>{' '}
            và{' '}
            <a href="https://www.hcaptcha.com/terms" className={styles.captchaLink} target="_blank" rel="noopener noreferrer">
              Điều khoản Dịch vụ
            </a>{' '}
            của hCaptcha.
          </p>
        </form>
      </div>
    </section>
  );
}
