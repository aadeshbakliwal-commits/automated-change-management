import ChangeRequestsList from '../components/ChangeRequestsList';

// Standalone preview of the agent-side Change requests list in its EMPTY state
// (a view with 0 change requests). Because the real list always ships with mock
// data, this lab renders the same component with `forceEmpty` so the empty
// state can be reviewed in full-page context. Route: /lab/change-requests-empty.
export default function ChangeRequestsEmptyLab() {
  return (
    <div style={{ height: '100vh' }}>
      <ChangeRequestsList
        forceEmpty
        onSelectRequest={() => {}}
        onCreateRequest={() => {}}
      />
    </div>
  );
}
