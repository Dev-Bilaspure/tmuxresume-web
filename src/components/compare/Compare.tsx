import styles from "./Compare.module.css";

const rows: [string, string, string][] = [
  ["When it saves", "on a key, or every 15 minutes with continuum", "within seconds of any change"],
  ["A shutdown closing everything", "can be saved over your last good state", "held back, so the last good state survives"],
  ["What you restore", "the whole server", "one session, any session, or all of them"],
  ["Coding agents", "started fresh, if added to its list of programs", "reopened on the conversation they had open"],
  ["Commands like npm run dev", "restarted if their name is on a list", "typed at the prompt, never run for you"],
  ["A window closed by mistake", "not covered", "tmuxresume reopen"],
  ["Older saves", "kept for 30 days", "recent, hourly and daily snapshots"],
];

export function Compare() {
  return (
    <section id="compare" className={styles.compare} aria-labelledby="compare-title">
      <div className={styles.intro}>
        <h2 id="compare-title">Coming from tmux-resurrect?</h2>
        <p>
          tmux-resurrect and tmux-continuum are well established, and tmuxresume borrows ideas from both. Here is
          where they differ.
        </p>
      </div>
      <div className={styles.scroll}>
        <table>
          <thead>
            <tr>
              <td />
              <th scope="col">tmux-resurrect and continuum</th>
              <th scope="col">tmuxresume</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([topic, theirs, ours]) => (
              <tr key={topic}>
                <th scope="row">{topic}</th>
                <td data-label="tmux-resurrect">{theirs}</td>
                <td data-label="tmuxresume" className={styles.ours}>
                  {ours}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={styles.move}>
        Moving over? <code>tmuxresume import</code> brings in tmux-resurrect&apos;s latest save, and{" "}
        <code>tmuxresume init</code> offers to do it for you.
      </p>
    </section>
  );
}
