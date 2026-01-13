import { useState, useCallback, useRef, useEffect } from 'react';
import { Input } from '@/shared/ui';
import { searchLocations, type SearchResult } from '@/entities/location';
import { cn } from '@/shared/lib/utils';
import { BottomSheetSearch } from './BottomSheetSearch';

interface SearchInputProps {
  onSelect: (result: SearchResult) => void;
  placeholder?: string;
  className?: string;
}

export function SearchInput({ onSelect, placeholder = '지역 검색...', className }: SearchInputProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isMobile, setIsMobile] = useState(false);
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640 || 'ontouchstart' in window);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleSearch = useCallback((value: string) => {
    setQuery(value);
    if (value.trim().length >= 1) {
      const searchResults = searchLocations(value);
      setResults(searchResults);
      setIsOpen(searchResults.length > 0);
      setSelectedIndex(-1);
    } else {
      setResults([]);
      setIsOpen(false);
    }
  }, []);

  const handleSelect = useCallback(
    (result: SearchResult) => {
      onSelect(result);
      setQuery('');
      setResults([]);
      setIsOpen(false);
      setShowBottomSheet(false);
      inputRef.current?.blur();
    },
    [onSelect]
  );

  const handleInputFocus = () => {
    if (isMobile) {
      inputRef.current?.blur();
      setShowBottomSheet(true);
    } else if (results.length > 0) {
      setIsOpen(true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && results[selectedIndex]) {
          handleSelect(results[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        inputRef.current?.blur();
        break;
    }
  };

  // Scroll to selected item
  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      const selectedItem = listRef.current.children[selectedIndex] as HTMLElement;
      selectedItem?.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <div ref={containerRef} className={cn('relative', className)}>
        {/* Search Icon Button for Mobile */}
        {isMobile ? (
          <button
            onClick={() => setShowBottomSheet(true)}
            className="glass-button p-3 touch-target flex items-center justify-center"
            aria-label="지역 검색"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </button>
        ) : (
          <>
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <Input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => handleSearch(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={handleInputFocus}
                placeholder={placeholder}
                autoComplete="off"
                className="pl-9"
              />
            </div>

            {isOpen && results.length > 0 && (
              <ul
                ref={listRef}
                className="absolute z-50 w-full mt-2 max-h-72 overflow-auto glass-card p-2 space-y-1 animate-fade-in-scale"
              >
                {results.map((result, index) => (
                  <li
                    key={result.address}
                    className={cn(
                      'px-3 py-2.5 rounded-lg cursor-pointer transition-all',
                      index === selectedIndex
                        ? 'bg-white/20 shadow-sm'
                        : 'hover:bg-white/10'
                    )}
                    onClick={() => handleSelect(result)}
                  >
                    <span className="text-white font-medium">{result.displayName}</span>
                    <span className="block text-sm text-white/50 mt-0.5">{result.address}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      {/* Mobile Bottom Sheet */}
      <BottomSheetSearch
        isOpen={showBottomSheet}
        onClose={() => setShowBottomSheet(false)}
        onSelect={handleSelect}
      />
    </>
  );
}
