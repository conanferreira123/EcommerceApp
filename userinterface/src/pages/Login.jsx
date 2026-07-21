import { useState } from "react";
import Base from "../components/Base";

function Login() {

    const [role, setRole] = useState("Customer");

    const [customers, setCustomers] = useState([
        // Later these will come from Django API
        // Example:
        // {id:1,name:"John",email:"john@gmail.com"}
    ]);

    const [name, setName] = useState("");

    const [email, setEmail] = useState("");

    const handleCustomerSelect = (e) => {

        const selectedId = e.target.value;

        const customer = customers.find(c => c.id.toString() === selectedId);

        if(customer){

            setName(customer.name);

            setEmail(customer.email);

        }else{

            setName("");

            setEmail("");

        }

    };

    const handleCustomerLogin = async (e)=>{

        e.preventDefault();

        const response = await fetch("http://127.0.0.1:8000/api/login/",{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                role:"Customer",

                name,

                email

            })

        });

        const data = await response.json();

        console.log(data);

    };


    const handleManagerLogin = async (e)=>{

        e.preventDefault();

        const response = await fetch("http://127.0.0.1:8000/api/login/",{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                role:"Manager"

            })

        });

        const data = await response.json();

        console.log(data);

    };


    return (

<div className="login-wrapper">

<div className="glass-card login-card">

<h2 style={{textAlign:"center",marginBottom:"1.5rem",fontSize:"2rem"}}>

Access Panel

</h2>

<div className="login-tabs">
<div className={`login-tab ${role==="Customer" ? "active":""}`} onClick={()=>setRole("Customer")}>Customer</div>
<div className={`login-tab ${role==="Manager" ? "active":""}`} onClick={()=>setRole("Manager")}>Manager (Admin)</div>
</div>



{role==="Customer" && (

<form onSubmit={handleCustomerLogin}>

<input type="hidden" value="Customer"/>

{customers.length>0 && (

<div className="form-group">

<label className="form-label">

Select Existing Customer

</label>

<select className="form-control" onChange={handleCustomerSelect}>

<option value="">

-- Create New Customer Profile --

</option>

{customers.map(customer=>(

<option key={customer.id} value={customer.id}>
{customer.name} ({customer.email})
</option>
))}

</select>

</div>

)}

<div className="form-group">

<label className="form-label">

Full Name

</label>

<input

type="text"

className="form-control"

value={name}

onChange={(e)=>setName(e.target.value)}

placeholder="John Doe"

required

/>

</div>

<div className="form-group">

<label className="form-label">

Email Address

</label>

<input

type="email"

className="form-control"

value={email}

onChange={(e)=>setEmail(e.target.value)}

placeholder="john@example.com"

required

/>

</div>

<button

type="submit"

className="btn btn-primary"

style={{width:"100%"}}

>

Enter as Customer

</button>

</form>

)}

{role==="Manager" && (

<form onSubmit={handleManagerLogin}>

<p

style={{

marginBottom:"1.5rem",

textAlign:"center",

fontSize:"0.95rem"

}}

>

No authentication required for demo purposes.

Gain access to add/remove products and view/process orders.

</p>

<button

type="submit"

className="btn btn-primary"

style={{

width:"100%"

}}

>

Enter as Manager

</button>

</form>

)}

</div>

</div>

);

}

export default Login;