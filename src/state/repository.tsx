import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Repository } from '../db/repositories';

interface RepoState {
  repo: Repository | null;
  storageError: string | null;
  ready: boolean;
}

let pending: Promise<Repository | null> | null = null;

function openOnce(): Promise<Repository | null> {
  pending ??= Repository.open().catch(() => null);
  return pending;
}

const RepositoryContext = createContext<RepoState>({
  repo: null,
  storageError: null,
  ready: false,
});

export function RepositoryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RepoState>({ repo: null, storageError: null, ready: false });

  useEffect(() => {
    let cancelled = false;
    void openOnce().then((repo) => {
      if (cancelled) return;
      setState({
        repo,
        ready: true,
        storageError: repo
          ? null
          : 'Penyimpanan browser tidak tersedia. Pekerjaanmu berjalan di memori dan akan hilang saat tab ditutup.',
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return <RepositoryContext.Provider value={state}>{children}</RepositoryContext.Provider>;
}

export function useRepository(): RepoState {
  return useContext(RepositoryContext);
}
