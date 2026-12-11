import { Styles } from "./styles.js";

const INTRO_PAGE_CSS = `
  .pg-intro {
    width: 100%;
    height: 100%;
    overflow-y: auto;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 32px 24px;
    background:
      radial-gradient(circle at top right, rgba(37, 99, 235, 0.06), transparent 42%),
      var(--pg-bg-app);
  }

  .pg-intro-card {
    width: 100%;
    max-width: 920px;
    background: var(--pg-bg-surface);
    border: 1px solid var(--pg-border);
    border-radius: 12px;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
    padding: 32px;
    display: flex;
    flex-direction: column;
    gap: 28px;
  }

  .pg-intro-header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    padding-bottom: 24px;
    border-bottom: 1px solid var(--pg-border);
  }

  .pg-intro-brand {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 580px;
  }

  .pg-intro-badge {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 999px;
    background: var(--pg-accent-soft);
    color: var(--pg-accent);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.02em;
    text-transform: uppercase;
  }

  .pg-intro-title {
    margin: 0;
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.2;
    color: var(--pg-text-primary);
  }

  .pg-intro-subtitle {
    margin: 0;
    font-size: 14px;
    line-height:
