export type TokenPageProps = { searchParams: Promise<{ token?: string | string[] }> };

/** ?token= з посилання в листі. */
export const getSearchToken = async (searchParams: TokenPageProps['searchParams']) => {
  const { token } = await searchParams;

  return Array.isArray(token) ? token[0] : token;
};
