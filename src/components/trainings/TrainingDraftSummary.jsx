import TrainingTypeBadge from './TrainingTypeBadge.jsx'

export default function TrainingDraftSummary({trainer, draft}) {
    return (
        <aside className="draft-summary" aria-live="polite">
            <h4>Draft summary</h4>
            <TrainingTypeBadge type={trainer.specialization}/>
            <dl>
                <dt>Trainer</dt>
                <dd>{trainer.firstName} {trainer.lastName}</dd>
                <dt>Name</dt>
                <dd>{draft.trainingName || '—'}</dd>
                <dt>Date</dt>
                <dd>{draft.trainingDate || '—'}</dd>
                <dt>Duration</dt>
                <dd>{draft.trainingDuration ? `${draft.trainingDuration} min` : '—'}</dd>
            </dl>
            <p className="form-note">Draft is not saved: it is cleared when you leave this page or reload it.</p>
        </aside>
    )
}
