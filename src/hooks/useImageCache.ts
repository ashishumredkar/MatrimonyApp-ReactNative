import { useCallback, useEffect, useState } from 'react';
import FastImage from 'react-native-fast-image';
import { logger } from '@utils/logger';

export function useClearImageCache(): { clearCache: () => Promise<void>; isClearing: boolean } {
  const [isClearing, setIsClearing] = useState(false);
  const clearCache = useCallback(async () => {
    setIsClearing(true);
    try { await FastImage.clearMemoryCache(); await FastImage.clearDiskCache(); logger.info('Image cache cleared'); }
    catch (e) { logger.warn('Clear cache failed', { e }); }
    finally { setIsClearing(false); }
  }, []);
  return { clearCache, isClearing };
}

export function useImageCacheSize(): { cacheSizeMB: number; isLoading: boolean } {
  const [cacheSizeMB, setCacheSizeMB] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => { setIsLoading(false); setCacheSizeMB(0); }, []);
  return { cacheSizeMB, isLoading };
}
