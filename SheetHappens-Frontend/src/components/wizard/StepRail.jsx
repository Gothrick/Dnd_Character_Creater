// Left-hand rail of wizard steps — ported from .step-rail in the mock-up
// (design/maquette/html/sheet-happens.html). A step is only marked "done"
// once the wizard has actually moved past it, not just because it has a
// value, so backing up to re-open a later step doesn't flash every step as
// complete.
/**
 * List of the wizard steps, marking the ones already passed and the current one.
 *
 * @param {object} props
 * @param {Array<{number: number, label: string}>} props.steps - The wizard steps.
 * @param {number} props.currentStep - Number of the current step.
 * @returns {JSX.Element} The step rail.
 */
export default function StepRail({ steps, currentStep }) {
  return (
    <div className="step-rail">
      {steps.map((step) => {
        const status = step.number < currentStep ? 'done' : step.number === currentStep ? 'current' : '';
        return (
          <div className={`step-rail-item ${status}`} key={step.number}>
            <span className="step-rail-num">{step.number < currentStep ? '✓' : step.number}</span>
            {step.label}
          </div>
        );
      })}
    </div>
  );
}
