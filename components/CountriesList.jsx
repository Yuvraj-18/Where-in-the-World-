import React, { useEffect, useState } from 'react'
import CountryCard from './CountryCard'
import CountriesListShimmer from './CountriesListShimmer'

export default function CountriesList({ query }) {
  const [countriesData, setCountriesData] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const apiKey = ' '

        
const responses = await Promise.all(
  [0, 100, 200].map(async (offset) => {
    const res = await fetch(
      `https://api.restcountries.com/countries/v5?limit=100&offset=${offset}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      }
    )
    console.log('Status:', res.status)

    if (!res.ok) {
      throw new Error(`API Error: ${res.status}`)
    }

    return res.json()
  })
)

const allCountries = responses.flatMap(
  (result) => result.data.objects
)

const excludedCountries = [
  'Abkhazia',
  'Northern Cyprus',
  'Somaliland',
  'South Ossetia',
];

const filteredCountries = allCountries.filter(
  country =>
    !excludedCountries.includes(country.names.common)
);

setCountriesData(filteredCountries);

      } catch (err) {
        console.error(err)
        setError(err.message)
      }
    };

    fetchCountries()
  }, [])

  if (error) return <p>{error}</p>

  if (!countriesData.length) {
    return <CountriesListShimmer />
  }

  return (
    <div className="countries-container">
      {countriesData
        .filter((country) =>
          country.names.common.toLowerCase().includes(query.toLowerCase()) ||
          country.region.toLowerCase().includes(query.toLowerCase())
        )
        .map((country) => (
          <CountryCard
            key={country.codes.alpha_3 || country.names.common}
            name={country.names.common}
            flag={
              country.codes?.alpha_2
              ? `https://flags.restcountries.com/v5/w320/${country.codes.alpha_2.toLowerCase()}.png`
              : country.flag?.url_svg || country.flag?.url_png
            }
            population={country.population || 0}
            region={country.region}
            capital={country.capitals?.[0]?.name}
            data={country}
          />
        ))}
    </div>
  )
}

