import styles from "./ProjectsSection.module.css";

const ExternalLinkIcon = () => (
  <svg width="20" height="12" viewBox="0 0 20 12" fill="none">
    <path d="M9.33333 12C8.96667 12 8.65278 11.8694 8.39167 11.6083C8.13056 11.3472 8 11.0333 8 10.6667V1.33333C8 0.966667 8.13056 0.652778 8.39167 0.391667C8.65278 0.130556 8.96667 0 9.33333 0H14V1.33333H9.33333V10.6667H18.6667V6H20V10.6667C20 11.0333 19.8694 11.3472 19.6083 11.6083C19.3472 11.8694 19.0333 12 18.6667 12H9.33333ZM12.4667 8.46667L11.5333 7.53333L17.7333 1.33333H15.3333V0H20V4.66667H18.6667V2.26667L12.4667 8.46667Z" fill="#505F76" />
  </svg>
);

const templateItems = [
  {
    id: "import",
    title: "Import Project",
    description: "Add a repo from your git provider",
    buttonLabel: "Import",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M9 15H11V11H15V9H11V5H9V9H5V11H9V15ZM10 20C8.61667 20 7.31667 19.7375 6.1 19.2125C4.88333 18.6875 3.825 17.975 2.925 17.075C2.025 16.175 1.3125 15.1167 0.7875 13.9C0.2625 12.6833 0 11.3833 0 10C0 8.61667 0.2625 7.31667 0.7875 6.1C1.3125 4.88333 2.025 3.825 2.925 2.925C3.825 2.025 4.88333 1.3125 6.1 0.7875C7.31667 0.2625 8.61667 0 10 0C11.3833 0 12.6833 0.2625 13.9 0.7875C15.1167 1.3125 16.175 2.025 17.075 2.925C17.975 3.825 18.6875 4.88333 19.2125 6.1C19.7375 7.31667 20 8.61667 20 10C20 11.3833 19.7375 12.6833 19.2125 13.9C18.6875 15.1167 17.975 16.175 17.075 17.075C16.175 17.975 15.1167 18.6875 13.9 19.2125C12.6833 19.7375 11.3833 20 10 20ZM10 18C12.2333 18 14.125 17.225 15.675 15.675C17.225 14.125 18 12.2333 18 10C18 7.76667 17.225 5.875 15.675 4.325C14.125 2.775 12.2333 2 10 2C7.76667 2 5.875 2.775 4.325 4.325C2.775 5.875 2 7.76667 2 10C2 12.2333 2.775 14.125 4.325 15.675C5.875 17.225 7.76667 18 10 18Z" fill="#505F76" />
      </svg>
    ),
  },
  {
    id: "nextjs",
    title: "Next.js Boilerplate",
    description: "Get started with Next.js and React.",
    buttonLabel: "Deploy",
    icon: <div className={styles.nextjsIcon} />,
  },
  {
    id: "chatbot",
    title: "Chatbot",
    description: "A full featured, hackable Next.js AI chatbot.",
    buttonLabel: "Deploy",
    icon: (
      <svg width="22" height="19" viewBox="0 0 22 19" fill="none">
        <path d="M3 13C2.16667 13 1.45833 12.7083 0.875 12.125C0.291667 11.5417 0 10.8333 0 10C0 9.16667 0.291667 8.45833 0.875 7.875C1.45833 7.29167 2.16667 7 3 7V5C3 4.45 3.19583 3.97917 3.5875 3.5875C3.97917 3.19583 4.45 3 5 3H8C8 2.16667 8.29167 1.45833 8.875 0.875C9.45833 0.291667 10.1667 0 11 0C11.8333 0 12.5417 0.291667 13.125 0.875C13.7083 1.45833 14 2.16667 14 3H17C17.55 3 18.0208 3.19583 18.4125 3.5875C18.8042 3.97917 19 4.45 19 5V7C19.8333 7 20.5417 7.29167 21.125 7.875C21.7083 8.45833 22 9.16667 22 10C22 10.8333 21.7083 11.5417 21.125 12.125C20.5417 12.7083 19.8333 13 19 13V17C19 17.55 18.8042 18.0208 18.4125 18.4125C18.0208 18.8042 17.55 19 17 19H5C4.45 19 3.97917 18.8042 3.5875 18.4125C3.19583 18.0208 3 17.55 3 17V13ZM8 11C8.41667 11 8.77083 10.8542 9.0625 10.5625C9.35417 10.2708 9.5 9.91667 9.5 9.5C9.5 9.08333 9.35417 8.72917 9.0625 8.4375C8.77083 8.14583 8.41667 8 8 8C7.58333 8 7.22917 8.14583 6.9375 8.4375C6.64583 8.72917 6.5 9.08333 6.5 9.5C6.5 9.91667 6.64583 10.2708 6.9375 10.5625C7.22917 10.8542 7.58333 11 8 11ZM14 11C14.4167 11 14.7708 10.8542 15.0625 10.5625C15.3542 10.2708 15.5 9.91667 15.5 9.5C15.5 9.08333 15.3542 8.72917 15.0625 8.4375C14.7708 8.14583 14.4167 8 14 8C13.5833 8 13.2292 8.14583 12.9375 8.4375C12.6458 8.72917 12.5 9.08333 12.5 9.5C12.5 9.91667 12.6458 10.2708 12.9375 10.5625C13.2292 10.8542 13.5833 11 14 11ZM7 15H15V13H7V15ZM5 17H17V5H5V17Z" fill="#505F76" />
      </svg>
    ),
  },
  {
    id: "express",
    title: "Express.js",
    description: "Get started with Express.js on Vercel",
    buttonLabel: "Deploy",
    icon: (
      <div className={styles.expressIcon}>
        <span className={styles.expressIconText}>ex</span>
      </div>
    ),
  },
  {
    id: "vite",
    title: "Vite + React Starter",
    description: "Get started with Vite and React on Vercel",
    buttonLabel: "Deploy",
    icon: <div className={styles.viteIcon} />,
  },
  {
    id: "browse",
    title: "Browse Templates",
    description: "Jumpstart AI projects, ecommerce, and more",
    buttonLabel: null,
    isLink: true,
    icon: <ExternalLinkIcon />,
    templateIcons: true,
  },
];

export default function ProjectsSection() {
  return (
    <section className={styles.projectsSection}>
      <h2 className={styles.sectionTitle}>Projects</h2>
      <div className={styles.emptyStateCard}>
        <div className={styles.uploadIconWrapper}>
          <div className={styles.uploadIconBox}>
            <svg width="30" height="22" viewBox="0 0 30 22" fill="none">
              <path d="M7.33333 21.3333C5.31111 21.3333 3.58333 20.6333 2.15 19.2333C0.716667 17.8333 0 16.1222 0 14.1C0 12.3667 0.522222 10.8222 1.56667 9.46667C2.61111 8.11111 3.97778 7.24444 5.66667 6.86667C6.22222 4.82222 7.33333 3.16667 9 1.9C10.6667 0.633333 12.5556 0 14.6667 0C17.2667 0 19.4722 0.905556 21.2833 2.71667C23.0944 4.52778 24 6.73333 24 9.33333C25.5333 9.51111 26.8056 10.1722 27.8167 11.3167C28.8278 12.4611 29.3333 13.8 29.3333 15.3333C29.3333 17 28.75 18.4167 27.5833 19.5833C26.4167 20.75 25 21.3333 23.3333 21.3333H16C15.2667 21.3333 14.6389 21.0722 14.1167 20.55C13.5944 20.0278 13.3333 19.4 13.3333 18.6667V11.8L11.2 13.8667L9.33333 12L14.6667 6.66667L20 12L18.1333 13.8667L16 11.8V18.6667H23.3333C24.2667 18.6667 25.0556 18.3444 25.7 17.7C26.3444 17.0556 26.6667 16.2667 26.6667 15.3333C26.6667 14.4 26.3444 13.6111 25.7 12.9667C25.0556 12.3222 24.2667 12 23.3333 12H21.3333V9.33333C21.3333 7.48889 20.6833 5.91667 19.3833 4.61667C18.0833 3.31667 16.5111 2.66667 14.6667 2.66667C12.8222 2.66667 11.25 3.31667 9.95 4.61667C8.65 5.91667 8 7.48889 8 9.33333H7.33333C6.04444 9.33333 4.94444 9.78889 4.03333 10.7C3.12222 11.6111 2.66667 12.7111 2.66667 14C2.66667 15.2889 3.12222 16.3889 4.03333 17.3C4.94444 18.2111 6.04444 18.6667 7.33333 18.6667H10.6667V21.3333H7.33333Z" fill="black" />
            </svg>
          </div>
        </div>

        <h3 className={styles.emptyStateTitle}>Deploy your first project</h3>
        <p className={styles.emptyStateDescription}>
          Start with one of our templates or create something new.
        </p>

        <div className={styles.templateList}>
          {templateItems.map((item) => (
            <div key={item.id} className={`${styles.templateItem} ${item.id === "import" ? styles.templateItemFirst : ""}`}>
              <div className={styles.templateItemLeft}>
                <div className={styles.templateItemIcon}>{item.icon}</div>
                <div className={styles.templateItemInfo}>
                  <span className={styles.templateItemTitle}>{item.title}</span>
                  <span className={styles.templateItemDesc}>{item.description}</span>
                </div>
              </div>
              {item.buttonLabel ? (
                <button className={styles.templateBtn}>{item.buttonLabel}</button>
              ) : (
                <ExternalLinkIcon />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
