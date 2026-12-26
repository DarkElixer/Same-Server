import { useState } from "react";
import { PiDotsThreeBold } from "react-icons/pi";
import styled from "styled-components";
import { removeFavorite, setFavoriteList } from "../../util/favorites";
import { FilterBar, FilterButton } from "../../ui/catalogStyles";
import Sheet from "../../ui/Sheet";

const Form = styled.form`
  display: grid;
  gap: 2.2rem;

  label {
    display: grid;
    gap: 1rem;
    font-size: 1.4rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.muted};
  }
  input {
    width: 100%;
    min-width: 0;
    min-height: 5.2rem;
    padding: 0 1.6rem;
    border: 1px solid transparent;
    border-radius: 1.6rem;
    outline: none;
    background: ${({ theme }) => theme.colors.surfaceRaised};
    color: ${({ theme }) => theme.colors.text};
    font-size: 1.6rem;
  }
  input:focus {
    border-color: ${({ theme }) => theme.colors.accentSoft};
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
  function changeOpen(value) {
    if (value) setName(item.list || "");
    setOpen(value);
  }
  return (
    <Sheet
      title={item.title}
      open={open}
      onOpenChange={changeOpen}
      trigger={
        <button type="button" aria-label={`Manage ${item.title}`}>
          <PiDotsThreeBold />
        </button>
      }
    >
      <Form onSubmit={save}>
        {lists.length > 0 && (
          <section>
            <h3>Move to</h3>
            <FilterBar role="group" aria-label="Move to">
              {["", ...lists].map((list) => (
                <FilterButton
                  key={list}
                  type="button"
                  $active={name === list}
                  aria-pressed={name === list}
                  onClick={() => setName(list)}
                >
                  {list || "My List"}
                </FilterButton>
              ))}
            </FilterBar>
          </section>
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
          <FilterButton type="button" onClick={() => removeFavorite(item.id)}>
            Remove
          </FilterButton>
          <FilterButton type="submit" $active>
            Save
          </FilterButton>
        </footer>
      </Form>
    </Sheet>
  );
}
