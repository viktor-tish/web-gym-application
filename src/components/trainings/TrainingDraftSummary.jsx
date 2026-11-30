import TrainingTypeBadge from './TrainingTypeBadge.jsx'

export default function TrainingDraftSummary({trainer, draft}) {
    return (
        <aside className="draft-summary" aria-live="polite">
            <h4>Draft summary</h4>
            {trainer && <TrainingTypeBadge type={trainer.specialization}/>}
            <dl>
                <dt>Trainer</dt>
                <dd>{trainer ? `${trainer.firstName} ${trainer.lastName}` : '—'}</dd>
                <dt>Name</dt>
                <dd>{draft.name.trim() || '—'}</dd>
                <dt>Date</dt>
                <dd>{draft.date || '—'}</dd>
                <dt>Duration</dt>
                <dd>{draft.duration ? `${draft.duration} min` : '—'}</dd>
            </dl>
            <p className="form-note">The draft is saved only after successful validation.</p>
        </aside>
    )
}
