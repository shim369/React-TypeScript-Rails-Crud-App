import type { KeyboardEvent, SubmitEvent } from "react";
import { useId, useState } from "react";
import { useNavigate } from "react-router";
import { useSuggestions } from "../hooks/useSuggestions";
import type { Suggestion } from "../types/post";
import Highlight from "./Highlight";
import { CloseIcon, SearchIcon } from "./icons";

interface SearchBoxProps {
  /** The search that is shown now. */
  query: string;
  onSearch: (query: string) => void;
}

/** Search with suggestions, following the ARIA combobox pattern. */
function SearchBox({ query, onSearch }: SearchBoxProps) {
  const navigate = useNavigate();
  const listId = useId();
  const [text, setText] = useState(query);
  const [shownQuery, setShownQuery] = useState(query);
  const [composing, setComposing] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const suggestions = useSuggestions(text, composing);

  // Follow the URL, for example after the Back button.
  if (query !== shownQuery) {
    setShownQuery(query);
    setText(query);
  }

  const expanded = open && suggestions.length > 0;
  const optionId = (index: number) => `${listId}-${index}`;

  const search = (value: string) => {
    setOpen(false);
    setActive(-1);
    onSearch(value.trim());
  };
  const choose = (suggestion: Suggestion) => {
    setOpen(false);
    void navigate(`/posts/${suggestion.id}`);
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const suggestion = expanded ? suggestions[active] : undefined;
    if (suggestion) choose(suggestion);
    else search(text);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    // These keys belong to the IME while Japanese text is being converted.
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Escape" && expanded) {
      event.preventDefault();
      setOpen(false);
      setActive(-1);
    } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && suggestions.length > 0) {
      event.preventDefault();
      setOpen(true);
      // -1 is the text itself, between the last suggestion and the first.
      const slots = suggestions.length + 1;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((current) => ((current + 1 + step + slots) % slots) - 1);
    }
  };

  return (
    <form className="search" role="search" onSubmit={handleSubmit}>
      <SearchIcon />
      <input
        type="text"
        role="combobox"
        aria-label="Search posts"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-activedescendant={expanded && active >= 0 ? optionId(active) : undefined}
        placeholder="Search posts…"
        autoComplete="off"
        enterKeyHint="search"
        maxLength={100}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        onCompositionStart={() => setComposing(true)}
        onCompositionEnd={() => setComposing(false)}
      />
      {text && (
        <button
          type="button"
          className="search-clear"
          aria-label="Clear search"
          onClick={() => {
            setText("");
            if (query) search("");
          }}
        >
          <CloseIcon />
        </button>
      )}
      <ul className="suggestions" id={listId} role="listbox" aria-label="Suggestions" hidden={!expanded}>
        {suggestions.map((suggestion, index) => (
          // The input keeps the focus and handles the keyboard.
          // oxlint-disable-next-line jsx-a11y/click-events-have-key-events
          <li
            key={suggestion.id}
            id={optionId(index)}
            role="option"
            aria-selected={index === active}
            onMouseDown={(event) => event.preventDefault()}
            onMouseMove={() => setActive(index)}
            onClick={() => choose(suggestion)}
          >
            <Highlight text={suggestion.title} query={text} />
          </li>
        ))}
      </ul>
    </form>
  );
}

export default SearchBox;
