import React from 'react'

function Name(props){
    return(
        <>
            <p>Name: {props.name}</p>
            <p>Password: {props.password}</p>
        </>
    );
}

export default Name;