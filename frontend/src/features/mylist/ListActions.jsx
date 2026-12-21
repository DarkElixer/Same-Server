import { useMobileSheet } from "../../ui/useMobileSheet";
import { MobileSheet } from "../../ui/MobileSheet";
import ChoiceMenu from "../../ui/ChoiceMenu";
import { Drawer } from "@base-ui/react/drawer";
import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { PiDotsThreeBold } from "react-icons/pi";
import styled from "styled-components";
import { removeFavorite, setFavoriteList } from "../../util/favorites";
import { FilterButton } from "../../ui/catalogStyles";
import StyledSelect from "../../ui/Select";

const Backdrop = styled(Dialog.Backdrop)`
  position: fixed;
  inset: 0;
  background: #100913bf;
  z-index: 2100;
`;
const Panel = styled(Dialog.Popup)`
  position: fixed;
  z-index: 2101;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: min(42rem, 100%);
  max-height: 90dvh;
  overflow: auto;
  border-radius: 2.2rem;
  padding: 2.4rem;
  background: ${({ theme }) => theme.colors.surface};
  &[data-sheet-body] {
    position: static;
    transform: none;
    width: 100%;
    background: transparent;
  }
  h2 {
    font-size: 2rem;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }
  form,
  label {
    display: grid;
    gap: 1.2rem;
  }
  form {
    margin-top: 2rem;
  }
  label {
    font-size: 1.4rem;
  }
  input {
    background: #17121c;
    border: 1px solid #ffffff40;
    color: inherit;
    min-height: 4.4rem;
    padding: 1rem;
    font-size: 1.6rem;
    border-radius: 1.2rem;
    min-width: 0;
    width: 100%;
  }
  footer {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }
  @media (max-width: 600px) {
    inset: auto 0 0;
    transform: none;
    width: 100%;
    padding-bottom: calc(2.4rem + env(safe-area-inset-bottom, 0px));
    border-radius: 2.2rem 2.2rem 0 0;
  }
`;

export default function ListActions({ item, lists }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  function save(event) {
    event.preventDefault();
    setOpen(false);
    setFavoriteList(item.id, name.trim());
  }
  const mobile = useMobileSheet();
  const Close = mobile ? Drawer.Close : Dialog.Close;
  function changeOpen(value) {
    if (value) setName(item.list || "");
    setOpen(value);
  }
  const form = (
    <form onSubmit={save}>
      {lists.length > 0 && (
        <label>
          Move to
          {mobile ? (
            <ChoiceMenu
              label="Move to"
              value={lists.includes(name) ? name : ""}
              onChange={setName}
              options={[["", "My List"], ...lists.map((list) => [list, list])]}
            />
          ) : (
            <StyledSelect
              value={lists.includes(name) ? name : ""}
              onChange={(event) => setName(event.target.value)}
            >
              <option value="">My List</option>
              {lists.map((list) => (
                <option key={list}>{list}</option>
              ))}
            </StyledSelect>
          )}
        </label>
      )}
      <label>
        List name
        <input
          value={name}
          maxLength={60}
          placeholder="Create a list"
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <footer>
        <FilterButton type="submit" $active>
          Save
        </FilterButton>
        <Close render={<FilterButton type="button" />}>Cancel</Close>
        <FilterButton type="button" onClick={() => removeFavorite(item.id)}>
          Remove
        </FilterButton>
      </footer>
    </form>
  );
  const trigger = (
    <button type="button" aria-label={`Manage ${item.title}`}>
      <PiDotsThreeBold />
    </button>
  );
  if (mobile)
    return (
      <MobileSheet label={item.title} trigger={trigger} open={open} onOpenChange={changeOpen}>
        <Panel as="div" data-sheet-body="">
          {form}
        </Panel>
      </MobileSheet>
    );
  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Trigger render={trigger} />
      <Dialog.Portal>
        <Backdrop />
        <Panel>
          <Dialog.Title>{item.title}</Dialog.Title>
          {form}
        </Panel>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
