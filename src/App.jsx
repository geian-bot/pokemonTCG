import { useState } from 'react'
import { useGetCardsQuery } from './features/api/pokemonApi'
import './App.css'
import logo from './assets/pokemon_logo.png'

function App() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const [showFilter, setShowFilter] = useState(false)
  const [sortField, setSortField] = useState('')
  const [sortOrder, setSortOrder] = useState('asc')
  const [filterType, setFilterType] = useState('')
  const [filterRarity, setFilterRarity] = useState('')

  const [selectedCard, setSelectedCard] = useState(null)

  const { data, error, isLoading } = useGetCardsQuery({
    searchTerm: search,
    page
  })

  let displayedCards = data?.data || []

  // Apply filters
  if (filterType) {
    displayedCards = displayedCards.filter((card) =>
      card.types?.includes(filterType)
    )
  }

  if (filterRarity) {
    displayedCards = displayedCards.filter(
      (card) => card.rarity === filterRarity
    )
  }

  // Apply sorting
  if (sortField) {
    displayedCards = [...displayedCards].sort((a, b) => {
      let valA, valB

      if (sortField === 'hp') {
        valA = Number(a.hp) || 0
        valB = Number(b.hp) || 0
      } else if (sortField === 'numerical') {
        valA = a.nationalPokedexNumbers?.[0] || 0
        valB = b.nationalPokedexNumbers?.[0] || 0
      } else {
        valA = a[sortField] || ''
        valB = b[sortField] || ''
      }

      if (sortOrder === 'asc') {
        return valA > valB ? 1 : -1
      } else if (sortOrder === 'desc') {
        return valA < valB ? 1 : -1
      } else if (sortOrder === 'alphabetical') {
        return valA.toString().localeCompare(valB.toString())
      } else if (sortOrder === 'numerical') {
        return (valA || 0) - (valB || 0)
      }
      return 0
    })
  }

  if (isLoading) return <h1 className="status">Loading...</h1>
  if (error) return <h1 className="status">Error fetching data</h1>

  return (
    <div className="container">
      <div className="header">
        <img src={logo} alt="Pokemon Logo" className="logo" />
      </div>

      <p className="description">
        Discover and learn more about your favorite Pokémon cards! 
        Search, filter, and explore them all.
      </p>

      <div className="searchContainer">
        <input
          type="text"
          className="searchBar"
          placeholder="Search Pokémon..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />

        <div className="filterWrapper">
          <button
            className="filterButton"
            onClick={() => setShowFilter(!showFilter)}
          >
            🔽 Filter
          </button>

          {showFilter && (
            <div className="filterDropdown">
              {/* Sort Options */}
              <label>Sort By:</label>
              <select
                value={sortField}
                onChange={(e) => setSortField(e.target.value)}
              >
                <option value="">None</option>
                <option value="name">Name</option>
                <option value="hp">HP</option>
                <option value="rarity">Rarity</option>
                <option value="numerical">Numerical (Pokédex #)</option>
              </select>

              <label>Order:</label>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
                <option value="alphabetical">Alphabetical</option>
                <option value="numerical">Numerical</option>
              </select>

              {/* Filter by Type */}
              <label>Type:</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="">All</option>
                <option value="Dragon">Dragon</option>
                <option value="Fairy">Fairy</option>
                <option value="Fighting">Fighting</option>
                <option value="Fire">Fire</option>
                <option value="Grass">Grass</option>
                <option value="Lightning">Lightning</option>
                <option value="Metal">Metal</option>
                <option value="Psychic">Psychic</option>
                <option value="Water">Water</option>
              </select>

              {/* Filter by Rarity */}
              <label>Rarity:</label>
              <select
                value={filterRarity}
                onChange={(e) => setFilterRarity(e.target.value)}
              >
                <option value="">All</option>
                <option value="Common">Common</option>
                <option value="Uncommon">Uncommon</option>
                <option value="Rare">Rare</option>
                <option value="Rare Holo">Rare Holo</option>
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="grid">
        {displayedCards.map((card) => (
          <div 
            key={card.id} 
            className="card"
            onClick={() => setSelectedCard(card)}
          >
            <img src={card.images.small} alt={card.name} />
            <div className="typeBadge">{card.types?.[0]}</div>
            <h3>{card.name}</h3>
          </div>
        ))}
      </div>

      <div className="pagination">
        <button
          disabled={page === 1}
          onClick={() => setPage((prev) => prev - 1)}
        >
          Previous
        </button>

        <span className="pageNumber">Page {page}</span>

        <button
          disabled={data && data.data.length < 50}
          onClick={() => setPage((prev) => prev + 1)}
        >
          Next
        </button>
      </div>

      {selectedCard && (
        <div className="modalOverlay" onClick={() => setSelectedCard(null)}>
          <div className="modalContent" onClick={(e) => e.stopPropagation()}>
            <button className="closeButton" onClick={() => setSelectedCard(null)}>✖</button>

            <div className="modalBody">
              <div className="modalImage">
                <img src={selectedCard.images.large} alt={selectedCard.name} />
              </div>
              <div className="modalInfo">
                <h2>{selectedCard.name}</h2>
                <div className="infoRow">
                  <p><strong>HP:</strong> {selectedCard.hp}</p>
                  <p><strong>Type:</strong> {selectedCard.types?.join(', ')}</p>
                </div>
                <div className="infoRow">
                  <p><strong>Subtypes:</strong> {selectedCard.subtypes?.join(', ')}</p>
                  <p><strong>Rarity:</strong> {selectedCard.rarity}</p>
                </div>
                <div className="infoRow">
                  <p><strong>Set:</strong> {selectedCard.set?.name}</p>
                </div>
                {selectedCard.abilities?.length > 0 && (
                  <div className="section">
                    <h3>Abilities:</h3>
                    {selectedCard.abilities.map((ability, idx) => (
                      <p key={idx}><strong>{ability.name}:</strong> {ability.text}</p>
                    ))}
                  </div>
                )}
                {selectedCard.attacks?.length > 0 && (
                  <div className="section">
                    <h3>Attacks:</h3>
                    {selectedCard.attacks.map((attack, idx) => (
                      <p key={idx}>
                        <strong>{attack.name}</strong> ({attack.cost.join(', ')}): {attack.damage} - {attack.text}
                      </p>
                    ))}
                  </div>
                )}
                {selectedCard.weaknesses?.length > 0 && (
                  <div className="section">
                    <h3>Weaknesses:</h3>
                    {selectedCard.weaknesses.map((w, idx) => (
                      <p key={idx}>{w.type} {w.value}</p>
                    ))}
                  </div>
                )}
                {selectedCard.resistances?.length > 0 && (
                  <div className="section">
                    <h3>Resistances:</h3>
                    {selectedCard.resistances.map((r, idx) => (
                      <p key={idx}>{r.type} {r.value}</p>
                    ))}
                  </div>
                )}
                {selectedCard.retreatCost?.length > 0 && (
                  <p><strong>Retreat Cost:</strong> {selectedCard.retreatCost.join(', ')}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App