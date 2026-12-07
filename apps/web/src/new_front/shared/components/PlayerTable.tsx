import "../styles/cards.css";

type PlayerTableProps = {
  size: "mine" | "opponent";
};

// The wooden table under a board. Scaled by the --scale CSS variable of the parent.
export function PlayerTable({ size }: PlayerTableProps) {
  return <div className={`nf-table nf-table--${size}`} aria-hidden="true" />;
}
