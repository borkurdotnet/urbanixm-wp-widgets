import { renderHook, waitFor } from '@testing-library/react';
import axios from 'axios';
import { useDataFetch } from '../useDataFetch';

// Mock axios
jest.mock('axios');
const mockedAxios = axios;

describe('useDataFetch', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return initial state', () => {
    const { result } = renderHook(() => useDataFetch('test-url'));
    
    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it('should fetch data successfully', async () => {
    const mockData = { test: 'data' };
    mockedAxios.get.mockResolvedValueOnce({ data: mockData });

    const { result } = renderHook(() => useDataFetch('test-url'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(mockData);
    expect(result.current.error).toBeNull();
    expect(mockedAxios.get).toHaveBeenCalledWith('test-url');
  });

  it('should handle fetch errors', async () => {
    const mockError = new Error('Network error');
    mockedAxios.get.mockRejectedValueOnce(mockError);

    const { result } = renderHook(() => useDataFetch('test-url'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toBeNull();
    expect(result.current.error).toBe(mockError);
    expect(mockedAxios.get).toHaveBeenCalledWith('test-url');
  });

  it('should not fetch when url is falsy', () => {
    const { result } = renderHook(() => useDataFetch(''));
    
    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(mockedAxios.get).not.toHaveBeenCalled();
  });

  it('should refetch when url changes', async () => {
    const mockData1 = { test: 'data1' };
    const mockData2 = { test: 'data2' };
    
    mockedAxios.get
      .mockResolvedValueOnce({ data: mockData1 })
      .mockResolvedValueOnce({ data: mockData2 });

    const { result, rerender } = renderHook(
      ({ url }) => useDataFetch(url),
      { initialProps: { url: 'test-url-1' } }
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(mockData1);

    // Change URL
    rerender({ url: 'test-url-2' });

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(mockData2);
    expect(mockedAxios.get).toHaveBeenCalledTimes(2);
    expect(mockedAxios.get).toHaveBeenNthCalledWith(1, 'test-url-1');
    expect(mockedAxios.get).toHaveBeenNthCalledWith(2, 'test-url-2');
  });

  it('should handle multiple hook instances independently', async () => {
    const mockData = { test: 'data' };
    mockedAxios.get.mockResolvedValueOnce({ data: mockData });

    // First hook instance
    const { result: result1, unmount: unmount1 } = renderHook(() => 
      useDataFetch('test-url')
    );

    await waitFor(() => {
      expect(result1.current.loading).toBe(false);
    });

    expect(result1.current.data).toEqual(mockData);
    unmount1();

    // Second hook instance with same URL should make its own request
    mockedAxios.get.mockResolvedValueOnce({ data: mockData });
    const { result: result2 } = renderHook(() => useDataFetch('test-url'));

    await waitFor(() => {
      expect(result2.current.loading).toBe(false);
    });

    expect(result2.current.data).toEqual(mockData);
    expect(mockedAxios.get).toHaveBeenCalledTimes(2); // Should make separate requests
  });
});
