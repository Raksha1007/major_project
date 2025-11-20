import React from 'react'
import heroImage from "../assets/hero_img.png"
import "../css/HeroSection.css"
const HeroSection = () => {


  return (
    <div className='hero_section_container'>

        <div className='box box_left'>
            <h1 className='hero_Text'>Know the Nearest <br/> EV Charger <br/> Location</h1>
        </div>
        <div className='box box_right'>
             <img src={heroImage} alt="hero_image" className="hero_image"/>
            

        </div>
      
    </div>
    
  )
}

export default HeroSection
