import React from 'react'
import HorizontalDot from './svg/HorizontalDot'

export default function Post() {
  return <div>
    <div>
        <div>
        <div className='font-sans font-medium'>
            Brass Moon
        </div>
        <div>
            <span>12m ago</span>
            <span>lonely</span>
        </div>
        </div>
        <div>
            <HorizontalDot />
        </div>
    </div>
    <div className='font-[serif] text-[22.4px] text-foreground hover:underline hover:underline-offset-2 hover:decoration-gray-4'>
        I moved to a new city eight months ago and I still eat dinner standing at the kitchen counter, because sitting at the table feels like admitting nobody is coming.
    </div>
    <div>
        <div>
        
        </div>
        <div>

        </div>
    </div>
  </div>
}
