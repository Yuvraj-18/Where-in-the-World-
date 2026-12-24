import React, { useEffect, useState } from 'react'

import './CountryDetail.css'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'
import CountryDetailShimmer from './CountryDetailShimmer'

export default function CountryDetail() {
  const [isDark] = useTheme()
  const params = useParams()
  const { state } = useLocation()
  const countryName = params.country

  const [countryData, setCountryData] = useState(null)
  const [notFound, setNotFound] = useState(false)


function updateCountryData(data) {
  const countryName =
    data.name?.common ||
    data.names?.common ||
    'Unknown Country';

  const nativeName =
    Object.values(
      data.name?.nativeName ||
      data.names?.native ||
      {}
    )[0]?.common || countryName;

  const capital = (
    data.capital ||
    data.capitals?.map((c) =>
      typeof c === 'string' ? c : c.name
    ) ||
    []
  );

  const flag =
    data.flags?.svg ||
    data.flag?.url_svg ||
    data.flag?.url_png;

  setCountryData({
    name: countryName,
    nativeName,
    population: data.population || 0,
    region: data.region || 'N/A',
    subregion: data.subregion || 'N/A',
    capital,
    flag,
    tld: data.tld || [],
    languages: Array.isArray(data.languages)
      ? data.languages.map((lang) => lang.name).join(', ')
      : Object.values(data.languages || {})
      .map((lang) =>
        typeof lang === 'string' ? lang : lang.name || lang.common
      )
      .join(', '),
    currencies: Object.values(data.currencies || {})
      .map((currency) => currency.name || currency)
      .join(', '),
    borders: [],
  });

  const borders = data.borders || [];

  Promise.all(
    borders.map(async (border) => {
      try {
        const code =
          typeof border === 'string'
            ? border
            : border.codes?.alpha_3;

        if (!code) return null;

        const res = await fetch(
          `https://restcountries.com/v3.1/alpha/${code}`
        );

        if (!res.ok) return null;

        const result = await res.json();

        return result[0]?.name?.common || null;
      } catch {
        return null;
      }
    })
  ).then((borderNames) => {
    setCountryData((prev) => ({
      ...prev,
      borders: borderNames.filter(Boolean),
    }));
  });
}

  useEffect(() => {
    if (state) {
      updateCountryData(state)
      return
    }

    fetch(`https://restcountries.com/v3.1/name/${countryName}?fullText=true`)
      .then((res) => res.json())
      .then(([data]) => {
        updateCountryData(data)
      })
      .catch((err) => {
        console.log(err)
        setNotFound(true)
      })
  }, [countryName])

  if (notFound) {
    return <div>Country Not Found</div>
  }

  return (
    <main className={`${isDark ? 'dark' : ''}`}>
      <div className="country-details-container">
        <span className="back-button" onClick={() => history.back()}>
          <i className="fa-solid fa-arrow-left"></i>&nbsp; Back
        </span>
        {countryData === null ? (
          <CountryDetailShimmer />
        ) : (
          <div className="country-details">
            <img src={countryData.flag} alt={`${countryData.name} flag`} />
            <div className="details-text-container">
              <h1>{countryData.name}</h1>
              <div className="details-text">
                <p>
                  <b>
                    Native Name: {countryData.nativeName || countryData.name}
                  </b>
                  <span className="native-name"></span>
                </p>
                <p>
                  <b>
                    Population: {countryData.population.toLocaleString('en-IN')}
                  </b>
                  <span className="population"></span>
                </p>
                <p>
                  <b>Region: {countryData.region}</b>
                  <span className="region"></span>
                </p>
                <p>
                  <b>Sub Region: {countryData.subregion}</b>
                  <span className="sub-region"></span>
                </p>
                <p>
                  <b>Capital: {countryData.capital?.join(', ')}</b>
                  <span className="capital"></span>
                </p>
                <p>
                  <b>Top Level Domain: {Array.isArray(countryData.tld)
                                        ? countryData.tld.join(', ') || 'Not Available'
                                        : countryData.tld || 'Not Available'}</b>
                  <span className="top-level-domain"></span>
                </p>
                <p>
                  <b>Currencies: {countryData.currencies}</b>
                  <span className="currencies"></span>
                </p>
                <p>
                  <b>Languages: {countryData.languages}</b>
                  <span className="languages"></span>
                </p>
              </div>
              {countryData.borders.length !== 0 && (
                <div className="border-countries">
                  <b>Border Countries: </b>&nbsp;
                  {countryData.borders.map((border) => (
                    <Link key={border} to={`/${border}`}>
                      {border}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
