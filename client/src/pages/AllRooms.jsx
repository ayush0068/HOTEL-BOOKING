import React, { useEffect, useState } from 'react'
import { assets, facilityIcons } from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import StarRating from '../components/StarRating'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const CheckBox = ({ label, selected = false, onChange = () => { } }) => {
    return (
        <label className="flex gap-3 items-center cursor-pointer mt-2 text-sm">
            <input type="checkbox" checked={selected} onChange={(e) => onChange(e.target.checked, label)} />
            <span className='font-light select-none'>{label}</span>
        </label>
    )
}

const RadioButton = ({ label, selected = false, onChange = () => { } }) => {
    return (
        <label className="flex gap-3 items-center cursor-pointer mt-2 text-sm">
            <input type="radio" name='sortOption' checked={selected} onChange={() => onChange(label)} />
            <span className='font-light select-none'>{label}</span>
        </label>
    )
}

const AllRooms = () => {
    const navigate = useNavigate()
    const { axios } = useAppContext()
    const [openFilters, setOpenFilters] = useState(false)
    const [rooms, setRooms] = useState([])
    const [loading, setLoading] = useState(true)

    // Filter & sort state
    const [selectedRoomTypes, setSelectedRoomTypes] = useState([])
    const [selectedPriceRanges, setSelectedPriceRanges] = useState([])
    const [sortOption, setSortOption] = useState('')

    const roomTypes = ["Single Bed", "Double Bed", "Luxury Room", "Family Suite"]
    const priceRanges = ['0 to 500', '500 to 1000', '1000 to 2000', '2000 to 3000']
    const sortOptions = ["Price Low to High", "Price High to Low", "Newest First"]

    // Fetch rooms from API
    const fetchRooms = async () => {
        try {
            setLoading(true)
            const { data } = await axios.get('/api/rooms')
            if (data.success) {
                setRooms(data.rooms)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchRooms()
    }, [])

    // Filter logic
    const getFilteredRooms = () => {
        let filtered = [...rooms]

        // Room type filter
        if (selectedRoomTypes.length > 0) {
            filtered = filtered.filter(r => selectedRoomTypes.includes(r.roomType))
        }

        // Price range filter
        if (selectedPriceRanges.length > 0) {
            filtered = filtered.filter(r => {
                return selectedPriceRanges.some(range => {
                    const [min, max] = range.split(' to ').map(Number)
                    return r.pricePerNight >= min && r.pricePerNight <= max
                })
            })
        }

        // Sort
        if (sortOption === 'Price Low to High') {
            filtered.sort((a, b) => a.pricePerNight - b.pricePerNight)
        } else if (sortOption === 'Price High to Low') {
            filtered.sort((a, b) => b.pricePerNight - a.pricePerNight)
        } else if (sortOption === 'Newest First') {
            filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        }

        return filtered
    }

    const handleRoomTypeChange = (checked, label) => {
        setSelectedRoomTypes(prev =>
            checked ? [...prev, label] : prev.filter(t => t !== label)
        )
    }

    const handlePriceRangeChange = (checked, label) => {
        const rangeVal = label.replace('Rs. ', '')
        setSelectedPriceRanges(prev =>
            checked ? [...prev, rangeVal] : prev.filter(r => r !== rangeVal)
        )
    }

    const clearFilters = () => {
        setSelectedRoomTypes([])
        setSelectedPriceRanges([])
        setSortOption('')
    }

    const filteredRooms = getFilteredRooms()

    return (
        <div className='flex flex-col-reverse lg:flex-row items-start justify-between pt-28 md:pt-35 px-4 md:px-16 lg:px-24'>
            <div className='w-full lg:w-auto lg:flex-1'>
                <div className='flex flex-col items-start text-left'>
                    <h1 className='font-playfair text-4xl md:text-[40px]'>Hotel Rooms</h1>
                    <p className='text-sm md:text-base text-gray-500/90 mt-2'>Make the most of our exclusive limited-time offers and specially curated packages to elevate your stay.</p>
                </div>

                {loading ? (
                    <div className='flex justify-center items-center py-20'>
                        <p className='text-gray-500'>Loading rooms...</p>
                    </div>
                ) : filteredRooms.length === 0 ? (
                    <div className='py-20 text-center text-gray-500'>
                        <p>No rooms found matching your criteria.</p>
                        <button onClick={clearFilters} className='mt-4 text-primary underline'>Clear Filters</button>
                    </div>
                ) : (
                    filteredRooms.map((room) => (
                        <div key={room._id} className='flex flex-col md:flex-row items-start py-10 gap-6 border-b border-gray-300 last:pb-30 last:border-0'>
                            <img
                                onClick={() => { navigate(`/rooms/${room._id}`); scrollTo(0, 0) }}
                                src={room.images[0]}
                                alt="hotel-img"
                                title='View Room Details'
                                className='max-h-65 md:w-1/2 rounded-xl shadow-lg object-cover cursor-pointer'
                            />
                            <div className='md:w-1/2 flex flex-col gap-2'>
                                <p className='text-gray-500'>{room.hotel.city}</p>
                                <p
                                    onClick={() => { navigate(`/rooms/${room._id}`); scrollTo(0, 0) }}
                                    className='text-gray-800 text-3xl font-playfair cursor-pointer'
                                >
                                    {room.hotel.name}
                                </p>
                                <div className='flex items-center'>
                                    <StarRating />
                                    <p className='ml-2'>200+ reviews</p>
                                </div>
                                <div className='flex items-center gap-1 text-gray-500 mt-2 text-sm'>
                                    <img src={assets.locationIcon} alt="location-icon" />
                                    <span>{room.hotel.address}</span>
                                </div>
                                <div className='flex flex-wrap items-center mt-3 mb-6 gap-4'>
                                    {room.amenities.map((item, index) => (
                                        <div key={index} className='flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F5F5FF]/70'>
                                            <img src={facilityIcons[item]} alt={item} className='w-5 h-5' />
                                            <p className='text-xs'>{item}</p>
                                        </div>
                                    ))}
                                </div>
                                <p className='text-xl font-medium text-gray-700'>
                                    Rs.{room.pricePerNight} /Night
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Filters Sidebar */}
            <div className='bg-white w-80 border border-gray-300 text-gray-600 max-lg:mb-8 min-lg:mt-16'>
                <div className={`flex items-center justify-between px-5 py-2.5 min-lg:border-b border-gray-300 ${openFilters && "border-b"}`}>
                    <p className='text-base font-medium text-gray-800'>FILTERS</p>
                    <div className='text-xs cursor-pointer'>
                        <span onClick={() => setOpenFilters(!openFilters)} className='lg:hidden'>{openFilters ? 'HIDE' : 'SHOW'}</span>
                        <span onClick={clearFilters} className='hidden lg:block hover:text-primary transition-colors'>CLEAR</span>
                    </div>
                </div>

                <div className={`${openFilters ? 'h-auto' : "h-0 lg:h-auto"} overflow-hidden transition-all duration-700`}>
                    <div className='px-5 pt-5'>
                        <p className='font-medium text-gray-800 pb-2'>Popular Filters</p>
                        {roomTypes.map((room, index) => (
                            <CheckBox
                                key={index}
                                label={room}
                                selected={selectedRoomTypes.includes(room)}
                                onChange={handleRoomTypeChange}
                            />
                        ))}
                    </div>

                    <div className='px-5 pt-5'>
                        <p className='font-medium text-gray-800 pb-2'>Price Range</p>
                        {priceRanges.map((range, index) => (
                            <CheckBox
                                key={index}
                                label={`Rs. ${range}`}
                                selected={selectedPriceRanges.includes(range)}
                                onChange={handlePriceRangeChange}
                            />
                        ))}
                    </div>

                    <div className='px-5 pt-5 pb-7'>
                        <p className='font-medium text-gray-800 pb-2'>Sort By</p>
                        {sortOptions.map((option, index) => (
                            <RadioButton
                                key={index}
                                label={option}
                                selected={sortOption === option}
                                onChange={setSortOption}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AllRooms