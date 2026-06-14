import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { assets, facilityIcons, roomCommonData } from '../assets/assets'
import StarRating from '../components/StarRating'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const RoomDetails = () => {
    const { id } = useParams()
    const { axios, getToken, user, navigate, currency } = useAppContext()
    const [room, setRoom] = useState(null)
    const [mainImage, setMainImage] = useState(null)
    const [loading, setLoading] = useState(true)
    const [bookingLoading, setBookingLoading] = useState(false)
    const [isAvailable, setIsAvailable] = useState(null)
    const [checkInDate, setCheckInDate] = useState('')
    const [checkOutDate, setCheckOutDate] = useState('')
    const [guests, setGuests] = useState(1)

    // Fetch room from API
    const fetchRoom = async () => {
        try {
            setLoading(true)
            const { data } = await axios.get('/api/rooms')
            if (data.success) {
                const found = data.rooms.find(r => r._id === id)
                if (found) {
                    setRoom(found)
                    setMainImage(found.images[0])
                } else {
                    toast.error('Room not found')
                    navigate('/rooms')
                }
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchRoom()
    }, [id])

    // Check availability
    const handleCheckAvailability = async (e) => {
        e.preventDefault()
        if (!checkInDate || !checkOutDate) {
            return toast.error('Please select check-in and check-out dates')
        }
        if (new Date(checkInDate) >= new Date(checkOutDate)) {
            return toast.error('Check-out date must be after check-in date')
        }
        try {
            const { data } = await axios.post('/api/bookings/check-availability', {
                room: id,
                checkInDate,
                checkOutDate
            })
            if (data.success) {
                setIsAvailable(data.isAvailable)
                if (data.isAvailable) {
                    toast.success('Room is available!')
                } else {
                    toast.error('Room is not available for selected dates')
                }
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    // Book the room
    const handleBooking = async () => {
        if (!user) {
            return toast.error('Please login to book a room')
        }
        if (!isAvailable) {
            return toast.error('Please check availability first')
        }
        try {
            setBookingLoading(true)
            const { data } = await axios.post('/api/bookings/book', {
                room: id,
                checkInDate,
                checkOutDate,
                guests
            }, {
                headers: { Authorization: `Bearer ${await getToken()}` }
            })
            if (data.success) {
                toast.success(data.message)
                navigate('/my-bookings')
                scrollTo(0, 0)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setBookingLoading(false)
        }
    }

    // Calculate nights and total price
    const getNights = () => {
        if (!checkInDate || !checkOutDate) return 0
        const diff = new Date(checkOutDate) - new Date(checkInDate)
        return Math.ceil(diff / (1000 * 3600 * 24))
    }

    const nights = getNights()
    const totalPrice = room ? nights * room.pricePerNight : 0

    // Get today's date for min date
    const today = new Date().toISOString().split('T')[0]

    if (loading) {
        return (
            <div className='flex justify-center items-center min-h-screen'>
                <p className='text-gray-500'>Loading room details...</p>
            </div>
        )
    }

    return room && (
        <div className='py-28 md:py-35 px-4 md:px-16 lg:px-24 xl:px-32'>
            {/* Room Details */}
            <div className='flex flex-col md:flex-row items-start md:items-center gap-2'>
                <h1 className='text-3xl md:text-4xl font-playfair'>
                    {room.hotel.name} <span className='font-inter text-sm'>({room.roomType})</span>
                </h1>
                <p className='text-xs font-inter py-1.5 px-3 text-white bg-orange-500 rounded-full'>20% OFF</p>
            </div>

            {/* Room Rating */}
            <div className='flex items-center gap-1 mt-2'>
                <StarRating />
                <p className='ml-2'>200+ Reviews</p>
            </div>

            {/* Room Address */}
            <div className='flex items-center gap-1 text-gray-500 mt-2'>
                <img src={assets.locationIcon} alt="location-icon" />
                <span>{room.hotel.address}</span>
            </div>

            {/* Room Images */}
            <div className='flex flex-col lg:flex-row mt-6 gap-6'>
                <div className='lg:w-1/2 w-full'>
                    <img src={mainImage} alt="Room Image" className='w-full rounded-xl shadow-lg object-cover' />
                </div>
                <div className='grid grid-cols-2 gap-4 lg:w-1/2 w-full'>
                    {room.images.length > 1 && room.images.map((image, index) => (
                        <img
                            onClick={() => setMainImage(image)}
                            key={index}
                            src={image}
                            alt="Room Image"
                            className={`w-full rounded-xl shadow-md object-cover cursor-pointer ${mainImage === image ? 'outline outline-3 outline-orange-500' : ''}`}
                        />
                    ))}
                </div>
            </div>

            {/* Room Highlights */}
            <div className='flex flex-col md:flex-row md:justify-between mt-10'>
                <div className='flex flex-col'>
                    <h1 className='text-3xl md:text-4xl font-playfair'>Experience Luxury Like Never Before</h1>
                    <div className='flex flex-wrap items-center mt-3 mb-6 gap-4'>
                        {room.amenities.map((item, index) => (
                            <div key={index} className='flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100'>
                                <img src={facilityIcons[item]} alt={item} className='w-5 h-5' />
                                <p className='text-sm'>{item}</p>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Room Price */}
                <p className='text-2xl font-medium'>{currency}{room.pricePerNight} /Night</p>
            </div>

            {/* CheckIn CheckOut Form */}
            <form
                onSubmit={handleCheckAvailability}
                className='flex flex-col md:flex-row items-start md:items-center justify-between bg-white shadow-[0px_0px_20px_rgba(0,0,0,0.15)] p-6 rounded-xl mx-auto mt-16 max-w-6xl'
            >
                <div className='flex flex-col flex-wrap md:flex-row items-start md:items-center gap-4 md:gap-10 text-gray-500'>
                    <div className='flex flex-col'>
                        <label htmlFor="checkInDate" className='font-medium'>Check-In</label>
                        <input
                            type="date"
                            id='checkInDate'
                            min={today}
                            value={checkInDate}
                            onChange={(e) => { setCheckInDate(e.target.value); setIsAvailable(null) }}
                            className='w-full rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none'
                            required
                        />
                    </div>

                    <div className='w-px h-15 bg-gray-300/70 max-md:hidden'></div>

                    <div className='flex flex-col'>
                        <label htmlFor="checkOutDate" className='font-medium'>Check-Out</label>
                        <input
                            type="date"
                            id='checkOutDate'
                            min={checkInDate || today}
                            value={checkOutDate}
                            onChange={(e) => { setCheckOutDate(e.target.value); setIsAvailable(null) }}
                            className='w-full rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none'
                            required
                        />
                    </div>

                    <div className='w-px h-15 bg-gray-300/70 max-md:hidden'></div>

                    <div className='flex flex-col'>
                        <label htmlFor="guests" className='font-medium'>Guests</label>
                        <input
                            type="number"
                            min={1}
                            max={10}
                            id='guests'
                            value={guests}
                            onChange={(e) => setGuests(e.target.value)}
                            className='max-w-20 rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none'
                            required
                        />
                    </div>
                </div>

                <div className='flex flex-col gap-3 max-md:w-full max-md:mt-6'>
                    <button
                        type='submit'
                        className='bg-primary hover:bg-primary-dull active:scale-95 transition-all text-white rounded-md md:px-10 py-3 md:py-4 text-base cursor-pointer'
                    >
                        Check Availability
                    </button>

                    {isAvailable && nights > 0 && (
                        <div className='text-center'>
                            <p className='text-sm text-gray-600 mb-2'>{nights} night{nights > 1 ? 's' : ''} · Total: {currency}{totalPrice}</p>
                            <button
                                type='button'
                                onClick={handleBooking}
                                disabled={bookingLoading}
                                className='w-full bg-green-600 hover:bg-green-700 active:scale-95 transition-all text-white rounded-md py-3 text-base cursor-pointer disabled:opacity-50'
                            >
                                {bookingLoading ? 'Booking...' : 'Book Now'}
                            </button>
                        </div>
                    )}

                    {isAvailable === false && (
                        <p className='text-center text-red-500 text-sm'>Not available for selected dates</p>
                    )}
                </div>
            </form>

            {/* Common Specification */}
            <div className='mt-25 space-y-4'>
                {roomCommonData.map((spec, index) => (
                    <div key={index} className='flex items-start gap-2'>
                        <img src={spec.icon} alt={`${spec.title}-icon`} className='w-6.5' />
                        <div>
                            <p className='text-base'>{spec.title}</p>
                            <p className='text-gray-500'>{spec.description}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className='max-w-3xl border-y border-gray-300 my-15 py-10 text-gray-500'>
                <p>Step into a stylish room that captures the vibrant essence of city life. Whether you're traveling solo, as a couple, with family, or in a group, this space offers the perfect blend of comfort and urban charm. Pricing is adjusted based on the number of nights, ensuring a seamless booking experience for any stay duration.</p>
            </div>

            {/* Posted By */}
            <div className='flex flex-col items-start gap-4'>
                <div className='flex gap-4'>
                    <img src={assets.logo} alt="Host" className='h-14 w-14 md:h-18 md:w-18 rounded-full invert' />
                    <div>
                        <p className='text-lg md:text-xl'>Hosted By {room.hotel.name}</p>
                        <div className='flex items-center mt-1'>
                            <StarRating />
                            <p className='ml-2'>200+ Reviews</p>
                        </div>
                    </div>
                </div>
                <button className='px-6 py-2.5 mt-4 rounded text-white bg-primary hover:bg-primary-dull transition-all cursor-pointer'>Contact Now</button>
            </div>
        </div>
    )
}

export default RoomDetails