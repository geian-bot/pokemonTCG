import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const pokemonApi = createApi({
  reducerPath: 'pokemonApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://api.pokemontcg.io/v2/',
    prepareHeaders: (headers) => {
      // Replace 'YOUR_API_KEY' with your key if needed
      headers.set('X-Api-Key', 'YOUR_API_KEY_HERE')
      return headers
    },
  }),
  endpoints: (builder) => ({
    getCards: builder.query({
    query: ({ searchTerm = '', page = 1 }) =>
        searchTerm
        ? `cards?q=name:${searchTerm}&pageSize=50&page=${page}`
        : `cards?pageSize=50&page=${page}`,
    }),

  }),
})

export const { useGetCardsQuery } = pokemonApi