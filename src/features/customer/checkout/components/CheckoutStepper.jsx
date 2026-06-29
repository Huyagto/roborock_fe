import styles from "./CheckoutComponents.module.css";

const STEPS = [
  { number: 1, label: "Giao hàng" },
  { number: 2, label: "Chi nhánh" },
  { number: 3, label: "Thanh toán" },
];

export default function CheckoutStepper({ currentStep = 2 }) {
  return (
    <nav className={styles.stepper} aria-label="Các bước thanh toán">
      {STEPS.map((step, index) => {
        const isActive = step.number <= currentStep;
        const isLast = index === STEPS.length - 1;

        return (
          <div key={step.number} className={styles.stepperItem}>
            <div className={styles.stepGroup}>
              <span
                className={`${styles.stepBadge} ${isActive ? styles.stepBadgeActive : styles.stepBadgeInactive}`}
                aria-current={step.number === currentStep ? "step" : undefined}
              >
                {step.number}
              </span>
              <span
                className={`${styles.stepLabel} ${isActive ? styles.stepLabelActive : styles.stepLabelInactive}`}
              >
                {step.label}
              </span>
            </div>
            {!isLast && <div className={styles.stepDivider} />}
          </div>
        );
      })}
    </nav>
  );
}
