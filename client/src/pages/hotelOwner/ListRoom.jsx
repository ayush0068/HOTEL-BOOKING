import React, { useEffect, useState } from 'react'
import Title from '../../components/Title'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const ListRoom = () => {
    const { axios, getToken, currency } = useAppContext()
    const [rooms, setRooms] = useState([])
    const [loading, setLoading] = useState(true)

    const fetchRooms = async () => {
        try {
            setLoading(true)
            const { data } = await axios.get('/api/rooms/owner', {
                headers: { Authorization: `Bearer ${await getToken()}` }
            })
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

    const handleToggle = async (roomId) => {
        try {
            const { data } = await axios.post('/api/rooms/toggle-availability',
                { roomId },
                { headers: { Authorization: `Bearer ${await getToken()}` } }
            )
            if (data.success) {
                toast.success(data.message)
                // Update locally without refetching
                setRooms(prev => prev.map(r =>
                    r._id === roomId ? { ...r, isAvailable: !r.isAvailable } : r
                ))
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    useEffect(() => {
        fetchRooms()
    }, [])

    return (
        <div>
            <Title
                align='left'
                font='outfit'
                title='Room Listings'
                subtitle='Manage and update your room listings effortlessly. Keep details current to ensure the best user experience.'
            />
            <p className='text-gray-500 mt-8'>All Rooms</p>

            <div className='w-full max-w-3xl text-left border border-gray-300 rounded-lg max-h-80 overflow-y-scroll mt-3'>
                <table className='w-full'>
                    <thead className='bg-gray-50'>
                        <tr>
                            <th className='py-3 px-4 text-gray-800 font-medium'>Name</th>
                            <th className='py-3 px-4 text-gray-800 font-medium max-sm:hidden'>Facility</th>
                            <th className='py-3 px-4 text-gray-800 font-medium'>Price /Night</th>
                            <th className='py-3 px-4 text-gray-800 font-medium text-center'>Available</th>
                        </tr>
                    </thead>
                    <tbody className='text-sm'>
                        {loading ? (
                            <tr>
                                <td colSpan={4} className='py-6 text-center text-gray-400'>Loading rooms...</td>
                            </tr>
                        ) : rooms.length === 0 ? (
                            <tr>
                                <td colSpan={4} className='py-6 text-center text-gray-400'>No rooms added yet</td>
                            </tr>
                        ) : (
                            rooms.map((item) => (
                                <tr key={item._id}>
                                    <td className='py-3 px-4 text-gray-700 border-t border-gray-300'>
                                        {item.roomType}
                                    </td>
                                    <td className='py-3 px-4 text-gray-700 border-t border-gray-300 max-sm:hidden'>
                                        {item.amenities.join(', ')}
                                    </td>
                                    <td className='py-3 px-4 text-gray-700 border-t border-gray-300'>
                                        {currency}{item.pricePerNight}
                                    </td>
                                    <td className='py-3 px-4 border-t border-gray-300 text-center'>
                                        {/* Fixed: working toggle with real API call */}
                                        <label className='relative inline-flex cursor-pointer text-gray-900 gap-3'>
                                            <input
                                                type="checkbox"
                                                className='sr-only peer'
                                                checked={item.isAvailable}
                                                onChange={() => handleToggle(item._id)}
                                            />
                                            <div className='w-12 h-7 bg-slate-300 rounded-full peer-checked:bg-blue-600 transition-colors duration-200'></div>
                                            <span className='dot absolute left-1 top-1 w-5 h-5 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-5'></span>
                                        </label>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default ListRoom