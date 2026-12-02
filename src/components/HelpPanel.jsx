import UiIcon from "./UiIcon.jsx";

const getInstallSteps = (platform, t) => {
  if (platform === "ios") {
    return [t("installIosStep1"), t("installIosStep2"), t("installIosStep3")];
  }

  if (platform === "android") {
    return [t("installAndroidStep1"), t("installAndroidStep2"), t("installAndroidStep3")];
  }

  return [t("installDesktopStep1"), t("installDesktopStep2")];
};

const HelpPanel = ({ canInstallPrompt, installPlatform, isInstalled, onClose, onInstall, t }) => {
  const installSteps = getInstallSteps(installPlatform, t);

  return (
    <section className="help-panel" aria-label={t("helpTitle")}>
      <div className="help-panel-header">
        <div className="title-with-icon">
          <UiIcon name="help" />
          <h2>{t("helpTitle")}</h2>
        </div>
        <button
          type="button"
          className="settings-close-button"
          aria-label={t("closeHelp")}
          title={t("closeHelp")}
          onClick={onClose}
        >
          <UiIcon name="close" />
        </button>
      </div>

      <section className="help-section">
        <h3>{t("whatItDoesTitle")}</h3>
        <p>{t("whatItDoesBody")}</p>
      </section>

      <section className="help-section">
        <h3>{t("howItWorksTitle")}</h3>
        <ol className="help-steps">
          <li>{t("howStepStart")}</li>
          <li>{t("howStepStops")}</li>
          <li>{t("howStepOptimize")}</li>
        </ol>
      </section>

      <section className="help-section">
        <div className="install-section-title">
          <UiIcon name="phone" />
          <h3>{t("installTitle")}</h3>
        </div>

        {isInstalled ? (
          <p className="install-status">{t("installAlreadyInstalled")}</p>
        ) : (
          <>
            <p>{t("installIntro")}</p>
            {canInstallPrompt && (
              <button type="button" className="primary-button install-button" onClick={onInstall}>
                <span className="button-with-icon">
                  <UiIcon name="download" />
                  <span>{t("installCta")}</span>
                </span>
              </button>
            )}
            <p className="install-note">
              {canInstallPrompt ? t("installFallbackIntro") : t("installManualIntro")}
            </p>
            <ol className="help-steps install-steps">
              {installSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </>
        )}
      </section>
    </section>
  );
};

export default HelpPanel;
