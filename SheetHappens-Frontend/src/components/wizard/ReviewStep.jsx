// Step 8: review — the actual character sheet (via the shared
// CharacterSheetView, built from the wizard's current draft state, see
// buildDraftSheetPreview in CreateCharacterPage.jsx) plus a validation
// panel. Errors come from the same App\Support\CharacterRuleValidator the
// save endpoint uses (POST /characters/validate, called by the orchestrator)
// so this panel is never a re-implementation of the backend's rules — it
// just renders whatever that endpoint returns. Errors block saving;
// warnings don't.
import { useLanguage } from '../../context/LanguageContext';
import CharacterSheetView from '../character/CharacterSheetView';

/**
 * Last wizard step: preview of the character sheet and the backend's validation result.
 * Errors block saving; warnings don't.
 *
 * @param {object} props
 * @param {object} props.characterPreview - Draft character, in the shape CharacterSheetView expects.
 * @param {object} [props.errors] - Validation errors from POST /characters/validate, keyed by field.
 * @param {object} [props.warnings] - Validation warnings, keyed by field.
 * @param {boolean} props.isValidating - True while the validation request is running.
 * @param {string} [props.submitError] - Message shown if saving failed.
 * @returns {JSX.Element} The review step.
 */
export default function ReviewStep({ characterPreview, errors, warnings, isValidating, submitError }) {
  const { t } = useLanguage();

  const errorEntries = Object.entries(errors ?? {});
  const warningEntries = Object.entries(warnings ?? {});

  return (
    <section className="wizard-step">
      <h3 className="wizard-step-title">{t('wizard.review.title')}</h3>
      <p className="wizard-step-hint">{t('wizard.review.hint')}</p>

      <div className="card">
        <div className="block-title">{isValidating ? t('wizard.review.validating') : t('wizard.review.errorsTitle')}</div>
        {!isValidating && errorEntries.length === 0 && warningEntries.length === 0 && (
          <p className="ledger-empty-note">{t('wizard.review.noIssues')}</p>
        )}
        {!isValidating && errorEntries.length > 0 && (
          <ul className="field-error" role="alert">
            {errorEntries.flatMap(([field, messages]) => messages.map((message, index) => <li key={`${field}-${index}`}>{message}</li>))}
          </ul>
        )}
        {!isValidating && warningEntries.length > 0 && (
          <>
            <div className="block-title">{t('wizard.review.warningsTitle')}</div>
            <ul className="ledger-empty-note">
              {warningEntries.flatMap(([field, messages]) => messages.map((message, index) => <li key={`${field}-${index}`}>{message}</li>))}
            </ul>
          </>
        )}
      </div>

      <div className="sample-sheet-glow">
        <CharacterSheetView character={characterPreview} />
      </div>

      {submitError && (
        <p className="field-error" role="alert">
          {submitError}
        </p>
      )}
    </section>
  );
}
