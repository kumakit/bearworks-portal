import styles from "./home.module.css";

export default function PortalRidge() {
  return (
    <svg className={styles.ridge} viewBox="0 0 600 250" preserveAspectRatio="none" aria-hidden="true" fill="currentColor">
      <path d="M462 125h32m-22 6h17m66-21h22m-33 5h21" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" opacity=".4" />
      <path d="M80 250L198 222 260 228 345 198 372 202 424 177 453 180 491 150 504 151 532 139 550 145 574 130 600 137V250Z" opacity=".1" />
      <path d="M245 250L355 216 380 219 403 206 438 196 475 170 490 175 514 164 544 180 564 174 600 156V250Z" opacity=".17" />
      <path d="M330 250L385 230 413 227 450 206 476 203 498 191 520 190 559 167 578 164 600 157V250Z" opacity=".25" />
      <path d="M390 250Q440 228 490 218T600 184V250Z" opacity=".3" />
    </svg>
  );
}
