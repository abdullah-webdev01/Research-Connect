"use client";

import { useState, useRef, useEffect } from "react";

interface Option {
  id: string;
  label: string;
  searchText: string;
  type: "SUPERVISOR";
}

interface AddCommitteeMemberInputProps {
  options: Option[];
  onAdd: (id: string, type: "SUPERVISOR") => void;
  placeholder?: string;
}

export default function AddCommitteeMemberInput({
  options,
  onAdd,
  placeholder = "Type to search supervisors...",
}: AddCommitteeMemberInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredOptions, setFilteredOptions] = useState(options);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      setFilteredOptions(
        options.filter((opt) => opt.searchText.toLowerCase().includes(query))
      );
    } else {
      setFilteredOptions(options);
    }
  }, [searchQuery, options]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (option: Option) => {
    onAdd(option.id, option.type);
    setSearchQuery("");
    setIsOpen(false);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        value={searchQuery}
        onChange={(e) => {
          setSearchQuery(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {isOpen && filteredOptions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
          {filteredOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => handleSelect(option)}
              className="w-full text-left px-3 py-2 text-sm hover:bg-blue-50"
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
      {isOpen && searchQuery && filteredOptions.length === 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
          <div className="px-3 py-2 text-sm text-gray-500">No results found</div>
        </div>
      )}
    </div>
  );
}

