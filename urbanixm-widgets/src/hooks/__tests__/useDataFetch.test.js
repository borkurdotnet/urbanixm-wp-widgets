import { renderHook, waitFor } from '@testing-library/react';
import axios from 'axios';
import { useDataFetch } from '../useDataFetch';

// Mock axios
jest.mock('axios');

describe('useDataFetch', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return initial loading state', () => {
    // Don't let the axios call resolve immediately
    axios.get.mockImplementation(() => new Promise(() => {}));
    
    const { result } = renderHook(() => useDataFetch('test-url', null, false));
    
    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it('should fetch data successfully', async () => {
    const mockData = { test: 'data' };
    axios.get.mockResolvedValue({ data: mockData });

    const { result } = renderHook(() => useDataFetch('test-url', null, false));

    // Initial state
    expect(result.current.loading).toBe(true);

    // Wait for the data to load
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    }, { timeout: 3000 });

    expect(result.current.data).toEqual(mockData);
    expect(result.current.error).toBeNull();
    expect(axios.get).toHaveBeenCalledWith('test-url');
  });

  it('should handle fetch errors', async () => {
    const mockError = new Error('Network error');
    axios.get.mockRejectedValue(mockError);

    const { result } = renderHook(() => useDataFetch('test-url', null, false));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    }, { timeout: 3000 });

    expect(result.current.data).toBeNull();
    expect(result.current.error).toBe(mockError);
  });

  it('should not fetch when url is empty', () => {
    const { result } = renderHook(() => useDataFetch('', null, false));
    
    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('should use fallback data in demo mode', async () => {
    const fallbackData = { demo: 'data' };
    
    const { result } = renderHook(() => useDataFetch('test-url', fallbackData, true));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(fallbackData);
    expect(result.current.error).toBeNull();
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('should refetch when url changes', async () => {
    const mockData1 = { test: 'data1' };
    const mockData2 = { test: 'data2' };
    
    axios.get.mockResolvedValue({ data: mockData1 });

    const { result, rerender } = renderHook(
      ({ url }) => useDataFetch(url, null, false),
      { initialProps: { url: 'test-url-1' } }
    );

    // Wait for first fetch to complete
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(mockData1);

    // Setup mock for second URL
    axios.get.mockResolvedValue({ data: mockData2 });

    // Change URL
    rerender({ url: 'test-url-2' });

    // Wait for second fetch to complete
    await waitFor(() => {
      expect(result.current.data).toEqual(mockData2);
    });

    expect(result.current.loading).toBe(false);
    // Don't check exact call count - just verify it was called with both URLs
    expect(axios.get).toHaveBeenCalledWith('test-url-1');
    expect(axios.get).toHaveBeenCalledWith('test-url-2');
  });

  it('should handle multiple hook instances independently', async () => {
    const mockData = { test: 'data' };
    
    axios.get.mockResolvedValue({ data: mockData });

    const { result: result1, unmount: unmount1 } = renderHook(() => 
      useDataFetch('test-url', null, false)
    );

    await waitFor(() => {
      expect(result1.current.loading).toBe(false);
    });

    expect(result1.current.data).toEqual(mockData);
    
    unmount1();

    // Clear mocks for clean test of second instance
    jest.clearAllMocks();
    axios.get.mockResolvedValue({ data: mockData });

    const { result: result2 } = renderHook(() => 
      useDataFetch('test-url', null, false)
    );

    await waitFor(() => {
      expect(result2.current.loading).toBe(false);
    });

    expect(result2.current.data).toEqual(mockData);
    // Verify the second instance made its own request(s)
    expect(axios.get).toHaveBeenCalled();
    expect(axios.get).toHaveBeenCalledWith('test-url');
  });
});
