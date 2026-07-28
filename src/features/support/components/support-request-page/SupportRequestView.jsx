import Link from "next/link";
import { CheckCircle2, ChevronRight, Circle } from "lucide-react";
import { REQUEST_TYPES, formatFileSize, formatOrderLabel, getRequestTypeLabel, getTicketReference } from "../../logic/support-request-page/supportRequestModel";
import styles from "../../styles/support-request-page/SupportRequestPage.module.css";

export default function SupportRequestView({ availableProducts, applyPromptSuggestion, canUploadEvidence, CurrentTypeIcon, currentTypeMeta, error, form, handleFileChange, handleSubmit, isTechnicalType, loadingOrders, promptSuggestions, recommendedSubject, removeSelectedFile, selectedFiles, selectedOrder, selectableOrders, steps, submitting, successTicket, updateField }) {
  return (
    <main className={styles.page}>
      <section className={styles.header}>
        <div>
          <span className={styles.eyebrow}>FORM THỦ CÔNG DỰ PHÒNG</span>
          <h1 className={styles.title}>Tự nhập ticket thủ công khi bạn không muốn dùng trợ lý AI.</h1>
          <p className={styles.description}>
            Đây là lối vào dự phòng. Luồng chính đã được chuyển về <strong>Trung tâm bảo hành & hỗ trợ</strong>, nơi AI sẽ hỏi,
            tạo ticket thật và cập nhật lịch sử ngay trên cùng một màn hình.
          </p>
        </div>
        <Link href="/support" className={styles.backLink}>
          Quay lại trung tâm hỗ trợ AI
        </Link>
      </section>

      <div className={styles.layout}>
        <div className={styles.mainColumn}>
          <section className={styles.formCard}>
            <div className={styles.stepHeader}>
              <div>
                <span className={styles.eyebrow}>LUỒNG XỬ LÝ</span>
                <h2 className={styles.sectionTitle}>Bạn đang ở bước nào?</h2>
              </div>
              <div className={`${styles.typeBadge} ${styles[`typeBadge_${currentTypeMeta.tone}`]}`}>
                <CurrentTypeIcon size={16} aria-hidden="true" />
                <span>{getRequestTypeLabel(form.type)}</span>
              </div>
            </div>
            <div className={styles.stepsGrid}>
              {steps.map((step, index) => (
                <div key={step.key} className={styles.stepCard}>
                  <div className={styles.stepTop}>
                    {step.done ? <CheckCircle2 size={18} aria-hidden="true" /> : <Circle size={18} aria-hidden="true" />}
                    <span>Bước {index + 1}</span>
                  </div>
                  <strong>{step.title}</strong>
                  <p>{step.description}</p>
                </div>
              ))}
            </div>
          </section>

          <form className={styles.formCard} onSubmit={handleSubmit}>
            <div className={styles.assistantHeader}>
              <div>
                <span className={styles.eyebrow}>GỢI Ý NHANH</span>
                <h2 className={styles.sectionTitle}>Chọn loại ticket và điền thủ công</h2>
              </div>
              <p className={styles.assistantHint}>Nếu muốn AI hỏi đáp và tạo ticket ngay trong lịch sử, hãy dùng trang `/support`.</p>
            </div>

            <div className={styles.quickTypeRow}>
              {REQUEST_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  className={`${styles.quickTypeButton} ${form.type === type.value ? styles.quickTypeButtonActive : ""}`}
                  onClick={() => updateField("type", type.value)}
                >
                  {type.label}
                </button>
              ))}
            </div>

            <div className={styles.promptList}>
              {promptSuggestions.map((prompt) => (
                <button key={prompt} type="button" className={styles.promptChip} onClick={() => applyPromptSuggestion(prompt)}>
                  {prompt}
                </button>
              ))}
            </div>

            <div className={styles.formSection}>
              <label className={styles.field}>
                <span>Loại yêu cầu</span>
                <select value={form.type} onChange={(event) => updateField("type", event.target.value)}>
                  {REQUEST_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                <small>{REQUEST_TYPES.find((item) => item.value === form.type)?.description}</small>
              </label>

              {form.type === "ORDER_SUPPORT" || isTechnicalType ? (
                <label className={styles.field}>
                  <span>Đơn hàng liên quan</span>
                  <select value={form.orderId} onChange={(event) => updateField("orderId", event.target.value)} disabled={loadingOrders}>
                    <option value="">{loadingOrders ? "Đang tải đơn hàng..." : "Chọn đơn hàng"}</option>
                    {selectableOrders.map((order) => (
                      <option key={order.id} value={order.id}>
                        {formatOrderLabel(order)}
                      </option>
                    ))}
                  </select>
                  <small>
                    {isTechnicalType
                      ? "Chỉ hiển thị các đơn đã nhận hàng để tạo báo lỗi hoặc yêu cầu bảo hành."
                      : "Chọn đơn hàng giúp service tra cứu nhanh hơn."}
                  </small>
                  {isTechnicalType ? <small>Chỉ các đơn đã vận chuyển hoặc đã giao mới được áp dụng cho case máy lỗi hoặc bảo hành.</small> : null}
                  {isTechnicalType && !loadingOrders && selectableOrders.length === 0 ? (
                    <small>Bạn chưa có đơn hàng đã giao để tạo báo lỗi hoặc bảo hành.</small>
                  ) : null}
                </label>
              ) : null}

              {isTechnicalType ? (
                <label className={styles.field}>
                  <span>Sản phẩm cần kiểm tra</span>
                  <select value={form.productId} onChange={(event) => updateField("productId", event.target.value)} disabled={!selectedOrder}>
                    <option value="">{selectedOrder ? "Chọn sản phẩm trong đơn" : "Hãy chọn đơn hàng trước"}</option>
                    {availableProducts.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                        {product.sku ? ` • ${product.sku}` : ""}
                      </option>
                    ))}
                  </select>
                  <small>Kỹ thuật chỉ nhận trực tiếp khi case gắn với đúng sản phẩm bạn đã mua.</small>
                </label>
              ) : null}

              <label className={styles.field}>
                <span>Tiêu đề yêu cầu</span>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(event) => updateField("subject", event.target.value)}
                  placeholder={recommendedSubject || "Ví dụ: Robot báo lỗi chổi chính không hoạt động"}
                />
                {recommendedSubject && !form.subject.trim() ? (
                  <small>
                    Gợi ý nhanh:{" "}
                    <button type="button" className={styles.inlineAction} onClick={() => updateField("subject", recommendedSubject)}>
                      dùng tiêu đề {recommendedSubject}
                    </button>
                  </small>
                ) : null}
              </label>

              <label className={`${styles.field} ${styles.fieldLarge}`}>
                <span>Mô tả chi tiết</span>
                <textarea
                  value={form.message}
                  onChange={(event) => updateField("message", event.target.value)}
                  placeholder="Mô tả rõ tình trạng đang gặp, thời điểm phát sinh và cách bạn đã thử xử lý."
                />
              </label>

              {canUploadEvidence ? (
                <div className={`${styles.field} ${styles.fieldLarge}`}>
                  <span>Ảnh hoặc video mô tả lỗi</span>
                  <label className={styles.uploadBox}>
                    <input type="file" accept="image/*,video/*" multiple onChange={handleFileChange} />
                    <strong>Tải lên tối đa 5 file</strong>
                    <p>Ảnh hoặc video giúp kỹ thuật xác định nhanh tình trạng máy. Bạn có thể gửi ảnh lỗi, clip tiếng ồn, dock không sạc hoặc mã lỗi trên ứng dụng.</p>
                    <small>Hỗ trợ ảnh và video. Mỗi file sẽ được tải lên ngay sau khi tạo phiếu thành công.</small>
                  </label>

                  {selectedFiles.length ? (
                    <div className={styles.fileGrid}>
                      {selectedFiles.map((item) => (
                        <article key={item.id} className={styles.fileCard}>
                          <div className={styles.filePreview}>
                            {item.previewUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.previewUrl} alt={item.name} />
                            ) : (
                              <div className={styles.videoPlaceholder}>
                                <span>VIDEO</span>
                              </div>
                            )}
                          </div>
                          <div className={styles.fileMeta}>
                            <strong>{item.name}</strong>
                            <p>
                              {item.type.startsWith("video/") ? "Video" : "Ảnh"} • {formatFileSize(item.size)}
                            </p>
                          </div>
                          <button type="button" className={styles.fileRemove} onClick={() => removeSelectedFile(item.id)}>
                            Bỏ file
                          </button>
                        </article>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {error ? <p className={styles.errorText}>{error}</p> : null}
            {successTicket ? (
              <div className={styles.successBox}>
                <strong>Đã gửi yêu cầu thành công.</strong>
                <span>Mã phiếu tham chiếu: {getTicketReference(successTicket)}. Service sẽ tiếp nhận trước và phản hồi sớm nhất.</span>
              </div>
            ) : null}

            <div className={styles.formActions}>
              <div className={styles.submitHint}>
                <strong>Phiếu sẽ được gửi tới</strong>
                <span>{isTechnicalType && form.orderId && form.productId ? "Kỹ thuật / bảo hành" : "Service tiếp nhận ban đầu"}</span>
              </div>
              <button type="submit" className={styles.submitButton} disabled={submitting}>
                {submitting ? "Đang gửi yêu cầu..." : currentTypeMeta.cta}
              </button>
            </div>
          </form>
        </div>

        <aside className={styles.sidePanel}>
          <div className={styles.infoCard}>
            <span className={styles.eyebrow}>QUY TẮC PHÂN LUỒNG</span>
            <ul className={styles.ruleList}>
              <li>Khiếu nại, góp ý, hỗ trợ đơn hàng: service tiếp nhận.</li>
              <li>Lỗi máy hoặc bảo hành có gắn đúng đơn hàng và sản phẩm: chuyển theo luồng kỹ thuật hoặc bảo hành.</li>
              <li>Nếu thiếu thông tin mua hàng, service sẽ nhận trước để hướng dẫn bổ sung.</li>
            </ul>
          </div>

          <div className={styles.infoCard}>
            <span className={styles.eyebrow}>CHATBOX SẼ HỎI GÌ?</span>
            <div className={styles.sideChecklist}>
              <div>
                <ChevronRight size={16} aria-hidden="true" />
                <span>Bạn đang cần bảo hành, báo lỗi hay hỗ trợ đơn hàng?</span>
              </div>
              <div>
                <ChevronRight size={16} aria-hidden="true" />
                <span>Đơn hàng nào liên quan đến sự cố này?</span>
              </div>
              <div>
                <ChevronRight size={16} aria-hidden="true" />
                <span>Sản phẩm nào cần được kỹ thuật kiểm tra?</span>
              </div>
              <div>
                <ChevronRight size={16} aria-hidden="true" />
                <span>Lỗi xuất hiện khi nào và bạn đã thử xử lý ra sao?</span>
              </div>
            </div>
            <Link href={`/support?type=${form.type}`} className={styles.backLink}>
              Chuyển sang trợ lý AI với loại ticket này
            </Link>
          </div>

          {selectedOrder ? (
            <div className={styles.infoCard}>
              <span className={styles.eyebrow}>ĐƠN ĐANG CHỌN</span>
              <h2 className={styles.infoTitle}>{formatOrderLabel(selectedOrder)}</h2>
              <div className={styles.productPreviewList}>
                {availableProducts.map((product) => (
                  <div key={product.id} className={styles.productPreview}>
                    <div className={styles.productThumb}>
                      {product.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={product.image} alt={product.name} />
                      ) : (
                        <span>{product.name.slice(0, 1)}</span>
                      )}
                    </div>
                    <div>
                      <strong>{product.name}</strong>
                      <p>
                        {product.sku || "Chưa có SKU"} • SL {product.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
