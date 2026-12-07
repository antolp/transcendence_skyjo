import type { ChangeEvent } from "react";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { SquareButton } from "../../../shared/components/SquareButton";
import { SelectField, type SelectOption } from "../../../shared/components/SelectField";
import { TextField } from "../../../shared/components/TextField";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { SORT_KEYS, STATUS_FILTER_KEYS } from "../choose.constants";
import type { LobbySearch, LobbySort } from "../choose.types";

type LobbyFiltersProps = {
  search: LobbySearch;
  onChange: (search: LobbySearch) => void;
  onRefresh: () => void;
};

const STATUSES: readonly LobbySearch["status"][] = ["all", "waiting", "playing", "finished"];
const SORTS: readonly LobbySort[] = ["newest", "name", "players"];

// Tools of the public lobby list. First row: search by name, and refresh. Second row:
// match status, order, and whether full lobbies are hidden.
export function LobbyFilters({ search, onChange, onRefresh }: LobbyFiltersProps) {
  const { t } = useTranslation();

  const statusOptions: SelectOption<LobbySearch["status"]>[] = STATUSES.map(status => ({
    value: status,
    label: t(STATUS_FILTER_KEYS[status]),
  }));
  const sortOptions: SelectOption<LobbySort>[] = SORTS.map(sort => ({
    value: sort,
    label: t(SORT_KEYS[sort]),
  }));

  function handleHidesFull(event: ChangeEvent<HTMLInputElement>) {
    onChange({ ...search, hidesFull: event.target.checked });
  }

  return (
    <div className="nf-choose__filters">
      <div className="nf-choose__search">
        <TextField
          label={t("searchLobbies")}
          value={search.name}
          onChange={name => onChange({ ...search, name })}
          placeholder={t("searchLobbies")}
          kind="search"
          isLabelHidden
        />
        <SquareButton
          icon="refresh"
          label={t("refreshLobbies")}
          variant="alt"
          onClick={onRefresh}
        />
      </div>
      <SelectField
        label={t("filterStatus")}
        value={search.status}
        options={statusOptions}
        onChange={status => onChange({ ...search, status })}
      />
      <SelectField
        label={t("sortLabel")}
        value={search.sort}
        options={sortOptions}
        onChange={sort => onChange({ ...search, sort })}
      />
      <label className="nf-check">
        <input type="checkbox" checked={search.hidesFull} onChange={handleHidesFull} />
        <OutlinedText size="md">{t("hideFull")}</OutlinedText>
      </label>
    </div>
  );
}
