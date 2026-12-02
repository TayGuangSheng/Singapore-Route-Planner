import UiIcon from "./UiIcon.jsx";

const OnboardingPrompt = ({ isInstalled, onDismiss, onInstall, onOpenHelp, t }) => {
  return (
    <section className="onboarding-prompt" aria-label={t("newUserGuide")}>
      <span className="onboarding-prompt-icon" aria-hidden="true">
        <UiIcon name="help" />
      </span>
      <div className="onboarding-prompt-content">
        <h2>{t("newHereTitle")}</h2>
        <p>{t("newHereBody")}</p>
        <div className="onboarding-prompt-actions">
          <button type="button" className="chip active" onClick={onOpenHelp}>
            <span className="button-with-icon">
              <UiIcon name="help" />
              <span>{t("showGuide")}</span>
            </span>
          </button>
          {!isInstalled && (
            <button type="button" className="chip" onClick={onInstall}>
              <span className="button-with-icon">
                <UiIcon name="download" />
                <span>{t("installShort")}</span>
              </span>
            </button>
          )}
          <button type="button" className="ghost-button onboarding-dismiss-button" onClick={onDismiss}>
            {t("hideGuide")}
          </button>
        </div>
      </div>
    </section>
  );
};

export default OnboardingPrompt;
