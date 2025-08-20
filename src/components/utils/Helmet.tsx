import { useEffect } from 'react';

interface HelmetProps {
  title: string;
}

export const Helmet = ({ title }: HelmetProps) => {
  useEffect(() => {
    document.title = title;
  }, [title]);

  return null;
};