import React from 'react'
import { Link } from 'react-router-dom'
import "../css/Navbar.css"
const Navbar = () => {
  return (
    <nav className='nav_container'>
        <div className="nav_left">
            <img src="" alt=""/>
            <ul className="nav_list">
                <li className="nav_item item1"><Link id='home' path='/' className='texts'>Home</Link></li>
                <li className="nav_item item2"><Link id='home' path='/' className='texts'>About</Link></li>
                <li className="nav_item item3"><Link id='home' path='/' className='texts'>Centers</Link></li>
            </ul>
        </div>
        
            <ul className="nav_right">
                <li className="nav_item item1"><Link id='home' to='/loginpage' className='texts'>Login</Link></li>
                <li className="nav_item item2"><Link id='home' to='/signup' className='texts'>SignUp</Link></li>
            </ul>
       

    </nav>
  )
}

export default Navbar
