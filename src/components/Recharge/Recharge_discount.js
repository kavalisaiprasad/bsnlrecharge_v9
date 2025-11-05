import React, { useEffect, useState } from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import "./Recharge.css";
const Recharge = () => {
  const [mobile, setMobile] = useState("");
  const [operatorCode, setOperatorCode] = useState("");
  const [circleCode, setCircleCode] = useState("");
  const [price, setPrice] = useState("");
  const [plan, setPlan] = useState("");
  const [des, setDes] = useState("");
  const [modalShow, setModalShow] = useState(false);
  const [plans, setPlans] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [activePlan, setActivePlan] = useState(null);
  const [Expiry_date, setExpiryDate] = useState(null);
  const [isBSNL, setIsBSNL] = useState(false);
  const [topPlans, setTopPlans] = useState([]);
  const [showResultModal, setShowResultModal] = useState(false);
  const [resultMessage, setResultMessage] = useState("");
  const [resultType, setResultType] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [recommendedPlans, setRecommendedPlans] = useState([]);
  const [zoneCode, setZoneCode] = useState("");
  const [circle_code, setCircle_code] = useState("");
  const [validation_api_url, setValidationApiUrl] = useState("");
  const [pgUrl, setPgUrl] = useState("");
  const [planSelected, setPlanSelected] = useState(false);
  const [amount, setAmount] = useState("");
  const [captchaError, setCaptchaError] = useState("");

//  const [discountedPrice, setDiscountedPrice] = useState(null);
  const [errors, setErrors] = useState({
    captcha: "",
    plan: "",
    amount: "",
  });
const tabOrder = [
  "Voice",
  "Data",
  "Voice & Data",
  "Topup",
  "VAS pack",
  "International Roaming"
];



  useEffect(() => {
    if (!/^\d{10}$/.test(mobile)) {
      resetState();
      setErrorMessage(""); 
      return;
    }

    setErrorMessage("");

    const fetchOperatorDetails = async () => {
      try {
        const response = await fetch(
          `https://bsnlrechargeapi.pyrogroup.com/bsnl-api/fetch-operator?mobile=${mobile}`
        );
        const result = await response.json();

        if (result.status === "SUCCESS") {
          setOperatorCode(result.operatorCode);
          setCircleCode(result.circleCode);
          setActivePlan(result.active_plan || "");
          setCircle_code(result.circle_code || "");
          setZoneCode(result.zone_code || "");
          setValidationApiUrl(result.validation_api_url || "");

          const formattedExpiryDate = result.Expiry_date
            ? new Date(result.Expiry_date).toLocaleDateString("en-GB").replace(/\//g, "-")
            : "";

          setExpiryDate(formattedExpiryDate);
       

          if (result.operatorCode === "BSNL") {
            setIsBSNL(true);
            setTopPlans(result.topplans || []);
            setRecommendedPlans(result["recommended plans"] || []);
            setErrorMessage("");
          } else {
            setIsBSNL(false);
            setTopPlans([]);
            setRecommendedPlans([]);
      setErrorMessage("Invalid mobile number. Please check and try again.");
          }
        } else if(result.status === "FAILED") {
          setErrorMessage( result.message || "Invalid mobile number. Please check and try again.");
          resetState();
        }
      } catch (error) {
        setErrorMessage("Something went wrong. Please try again.");
        resetState();
      }
    };

    fetchOperatorDetails();
    setCaptcha(generateCaptcha());
  }, [mobile]);

  const getFormattedValidity = (validity) => {
  const v = validity.trim().toLowerCase();

  if (!isNaN(v)) {
    if (parseInt(v) === 1) return "1 day";
    return `${v} days`;
  }

  return v.includes("month") ? validity : validity;
};

  useEffect(() => {
    if (!mobile) {
      resetState();
    }
  }, [mobile]);

  const resetState = () => {
    setOperatorCode("");
    setCircleCode("");
    setPrice("");
    setPlan("");
    setDes("");
    setIsBSNL(false);
    setTopPlans([]);
    setPlans([]);
    setModalShow(false);
    setRecommendedPlans([]);
    setCircle_code("");
    setZoneCode("");
    setValidationApiUrl("");
    setUserInput("");
    setMessage("");
    setIsCaptchaValid(false);
    setErrors({ captcha: "", plan: "", amount: "" });
    setPlanSelected(false);
    setCaptchaError("");
    setAmount("");
    setActivePlan("");
    setExpiryDate("");
    setPgUrl("");
  };

 const fetchPlans = async (operator, circle) => {
  if (!operator || !circle) return;

  try {
    const response = await fetch(
      `https://bsnlrechargeapi.pyrogroup.com/api/recharge-plansnew?operatorCode=${operator}&circleCode=${circle}`
    );
    const result = await response.json();

    if (result.mobilePlans && typeof result.mobilePlans === "object") {
  let formattedPlans = Object.entries(result.mobilePlans)
  .filter(([key, value]) => Array.isArray(value) && value.length > 0)
  .map(([key, plans]) => ({
    service: serviceNameMap[key.trim()] || key.trim(), // Normalize service name
    originalKey: key.trim(),
    plans,
  }));

// Sort by internal tab order
formattedPlans.sort((a, b) => {
  const indexA = tabOrder.indexOf(a.service);
  const indexB = tabOrder.indexOf(b.service);
  return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
});


      setPlans(formattedPlans);
    } else {
      setPlans([]);
    }
  } catch (error) {
    setPlans([]);
  }
};

const serviceNameMap = {
  "Voice Packs": "Voice",
  "Data Packs": "Data",
  "Voice & Data Packs": "Voice & Data",
  "TOPUP": "Topup",
  "VAS Packs": "VAS pack",
  "International Roaming": "International Roaming"
};


  const openModal = async () => {
    if (operatorCode && circleCode && isCaptchaValid) {
      await fetchPlans(operatorCode, circleCode);
    }
    setTimeout(() => setModalShow(true), 300);
  };

  const setPlanDetails = (productCode, denomination, description) => {
    setPlan(productCode);
    setPrice(denomination);
    setDes(description);
    setPlanSelected(true);
    setModalShow(false);
  };

 
  
  const handleOpenConfirmModal = () => {
    if (!mobile || !price) {
      setErrorMessage("Please enter mobile number and select a plan.");
      return;
    }
    setShowConfirmModal(true);
  };

 
  const generateCaptcha = () => {
    const chars = "ABCDEFGHJKMNOPQRSTUVWXYZabcdefghjkmnopqrstuvwxyz0123456789";
    let captcha = "";
    for (let i = 0; i < 6; i++) {
      captcha += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return captcha;
  };
  const [captcha, setCaptcha] = useState(generateCaptcha());
  const [userInput, setUserInput] = useState("");
  const [message, setMessage] = useState("");
  const [isCaptchaValid, setIsCaptchaValid] = useState(false);

  const handleInputChange = (e) => {
    const value = e.target.value.slice(0, 6);
    setUserInput(e.target.value);
  setCaptchaError("");

  
    if (value.length === captcha.length) {
      if (value === captcha) {
        setMessage("✅ CAPTCHA Matched!");
        setIsCaptchaValid(true); 
      } else {
        setMessage("❌ CAPTCHA Incorrect!");
        setIsCaptchaValid(false); 
      }
    } else {
      setMessage("");
      setIsCaptchaValid(false);
    }
  };

  
   const handlePayment = async () => {
    const apiUrl = "https://bsnlrechargeapi.pyrogroup.com/bsnl-api/validate";
    const requestData = { 
      destMsisdn: mobile, 
      denomination: price,
      zone_code: zoneCode, 
      circle_code: circle_code,
      url: validation_api_url ,
    };
    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });
  
      const result = await response.json();
  
      if (response.ok && result.message === "DIAMETER_SUCCESS") {
        setPgUrl(result.data.pgurl);
        setShowConfirmModal(true); 
      } else if (result.message === "Validation failed") {
        const errorMessage = result.data?.status_desc || "Validation failed"; 
        setResultMessage(errorMessage);
        setResultType("error");
        setShowResultModal(true);
      } else {
        const errorMessage = result.error || result.message || "Something went wrong"; 
        setResultMessage(errorMessage);
        setResultType("error");
        setShowResultModal(true); 
      }
    } catch (error) {
      setResultMessage("Recharge request failed. Please try again.");
      setResultType("error");
      setShowResultModal(true); 
    }
  };
  

  const handleProceed = () => {
    let newErrors = { captcha: "", plan: "", amount: "" };
  
    if (!isCaptchaValid) newErrors.captcha = "Please complete the CAPTCHA.";
    if (!price) newErrors.amount = "Please enter an amount.";
    if (!planSelected) newErrors.plan = "Plan not selected, proceeding without plan.";
  
    setErrors(newErrors);
  
    
    if (isCaptchaValid && price) {
      handlePayment();
    }
  };
  
  

  const handleSelectPlanClick = () => {
    if (!isCaptchaValid) {
      setCaptchaError("Please enter the correct CAPTCHA"); 
    } else if (isCaptchaValid) {
      setModalShow(true); 
      openModal();
    } else {
      setCaptchaError(""); 
      setPlanSelected(true);
      setModalShow(true);
    }
  };


  
// const DISCOUNT_MAP = {
//   199: 195,
//   485: 475,
//   1999: 1959
// };

// useEffect(() => {
//   const numericPrice = parseFloat(price);
//   if (!isNaN(numericPrice) && DISCOUNT_MAP[numericPrice]) {
//     setDiscountedPrice(DISCOUNT_MAP[numericPrice]);
//   } else {
//     setDiscountedPrice(numericPrice); 
//   }
// }, [price]);

// const getDiscountedPrice = (price) => {
//   const numericPrice = parseFloat(price);
//   return DISCOUNT_MAP[numericPrice] || null; 
// };


  const handleAmountChange = async (e) => {
    const enteredAmount = e.target.value;
    setPrice(enteredAmount);
  
    if (!userInput) {
      setCaptchaError("Please enter CAPTCHA");
    } else {
      setCaptchaError(""); 
    }
  
    if (operatorCode && circleCode) {
      try {
        const response = await fetch(
          `https://bsnlrechargeapi.pyrogroup.com/api/recharge-plansnew?operatorCode=${operatorCode}&circleCode=${circleCode}`
        );
        const result = await response.json();
        
  
        if (result.mobilePlans && typeof result.mobilePlans === "object") {
          const allPlans = Object.values(result.mobilePlans).flat();
  
  
          const selectedPlan = allPlans.find(
            (plan) => parseInt(plan.price) === parseInt(enteredAmount)
          );
  
          if (selectedPlan) {
   
  
            setDes(selectedPlan.description || "No description available");
          } else {
            setDes(""); 
          }
        } else {
          setDes("");
        }
      } catch (error) {
        setDes("");
      }
    }
  };
  
  const sortedPlans = [...plans].sort((a, b) => 
    a.service === "POPULAR PACK" ? -1 : b.service === "POPULAR PACK" ? 1 : 0
  );
  


  
  return (
    <>
      <div className="main" id="main">
        <div className="container">
          <div className="row">
            <div className="col-md-6 offset-md-3 d-flex align-items-center justify-content-center">
              <div className="my-form w-100 m-1 p-3">
                <div className="form-group mt-3 mb-3">
                  <label>Mobile Number</label>
                  <input
                    className="form-control"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    maxLength={10}
                  />
                  {errorMessage && <p className="text-danger mt-2">{errorMessage}</p>}
                </div>
             
                <div className="form-group mt-3 mb-3">
                  <label>Circle Name</label>
                  <input className="form-control" type="text" value={circleCode} readOnly />
                </div>
                <div className="form-group mt-3 mb-3">
                <div className="row">
    <input
      type="text"
      className="form-controls col-5"
      value={userInput}
      onChange={handleInputChange}
      maxLength={6}
      placeholder="Enter CAPTCHA"
    />

    
    <div className="col-6 captchcss" >
      <div className="captchinner" >
        {captcha}
      </div>
      <button
        className="refreshbtn captchbtn"
        onClick={() => {
          setCaptcha(generateCaptcha());
          setUserInput("");
          setMessage("");
          setIsCaptchaValid(false);
          setCaptchaError(""); 
        }}
        
      >
        <i className="fa-solid fa-arrows-rotate"></i>
      </button>
    </div>
    {captchaError && <p className="captchaerror">{captchaError}</p>}

  </div>
<div className="row">
{message && (
  <p className={message.includes("✅") ? "success-message" : "error-message"}>
  {message}
</p>

  )}
</div>
{setErrors && <p className="text-danger mt-1">{setErrors}</p>}
  </div>



  <div className="form-group mt-2">
    <label>Amount</label>
    <input className="form-control" type="text" value={price} onChange={handleAmountChange}    />
    
    <div className="coupon-container mt-3">
  <div className="coupon-badge">Special Voucher </div>

  <div className="d-flex align-items-center justify-content-between">
    <div className="coupon-left">
      <h6><strong>STV ₹ 225 BSNL Silver Jubilee Plan </strong></h6>
      <p className="mb-1">
Unlimited Voice calls + 2.5 GB/day (thereafter U/L data with speed reduced to 40 kbps) + 100 SMS/day with 30 days validity</p>
  
    </div>

   
  </div>
</div> 

    {operatorCode === "BSNL" &&  (
      <div className="row saiprasad">
        <div className="col-6 mt-3">
          <p>Active plan: <b className="text-secondary">{activePlan}</b></p>
        </div>
        <div className="col-6 mt-3 text-end">
          <p>Expiry date: <b className="text-secondary">{Expiry_date}</b></p>
        </div>
      </div>
    )}

{mobile.length === 10 && isCaptchaValid &&  activePlan !== 0 && Expiry_date !== 0 && (
  <span>
    <a onClick={openModal} >Browse a Plan</a>
  </span>
)}

  </div>

          <div>
          {mobile.length === 10 && isCaptchaValid && activePlan !== 0 && Expiry_date !== "" && topPlans.length > 0 && (
  <h6 className="text-center mb-2 ownfont" >
    Recommended Plans
  </h6>
)}

      <div className="row">
 
      {mobile.length === 10 &&  isBSNL && isCaptchaValid && topPlans.length > 0 && activePlan !==0 && Expiry_date !==""  &&
  topPlans.map((plan, index) => (
    <div
      className="recharge-card"
      onClick={() => setPlanDetails(plan.rech_type_desc, plan.amount, plan.description)}
      key={index}
    >
      <div className="plan-label">{plan.rech_type_desc}</div>
      <div className="plan-details row mt-2">
        <div className="col-5">
          <h2>₹ {plan.amount}</h2>
        </div>
        <p className="col-4">{plan.rech_type}</p>
<p className="col-3">
  {(() => {
    const v = plan.validity?.toLowerCase().trim();
    if (!v) return "N/A";
    if (v.includes("one month")) return "one month";
    if (v.match(/^\d+days$/)) return `${parseInt(v)} days`;
    return plan.validity;
  })()}
</p>
      </div>
      <p className="text-muted own-text">{plan.short_desc}</p>
    </div>
  ))
}


      </div>
      </div>  


      <div className="text-center">
    {!isCaptchaValid && errors?.captcha && <p className="text-red-500">{errors.captcha}</p>}
   

    {isCaptchaValid  && price ? (
      <Button className="own-saitext own-texts" onClick={handleProceed}>
  Recharge&nbsp;
<strong>₹{price}</strong>

</Button>

) : (
  <Button className="own-saitext mt-2" onClick={handleSelectPlanClick}>
    Select a Plan
  </Button>
)}

  </div>




                <Modal show={showResultModal} onHide={() => setShowResultModal(false)}>
  <Modal.Header closeButton>
    <Modal.Title>Recharge Status</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    <p>{resultMessage}</p> 
  </Modal.Body>
  <Modal.Footer>
    <Button variant="secondary" onClick={() => setShowResultModal(false)}>Close</Button>
  </Modal.Footer>
</Modal>



<Modal 
  show={showConfirmModal} 
  onHide={() => {
    setShowConfirmModal(false);
  }}
>
  <Modal.Header closeButton>
    <Modal.Title>Confirm Recharge</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    <p><strong>Mobile Number:</strong> {mobile}</p>
    {/* <p><strong>Amount:</strong> ₹ {price}</p> */}
<p><strong>Amount:</strong> ₹ {price}</p>


    <p><strong>Description:</strong> {des}</p>
  </Modal.Body>
  <Modal.Footer>
    <Button 
      variant="secondary" 
      onClick={() => {
        setShowConfirmModal(false);
      }}
    >
      Cancel
    </Button>
    <Button 
      variant="primary"  
      className="own-texts own-saitext btn"  
      onClick={() => {
        setShowConfirmModal(false);
      }} 
    >
      <a href={pgUrl}>Confirm</a>
    </Button>
  </Modal.Footer>
</Modal>



     
                <Modal show={modalShow} className="smodal" onHide={() => setModalShow(false)} >
  <Modal.Header closeButton>
    <Modal.Title className="text-center">Select a Plan</Modal.Title>
  </Modal.Header>
  <Modal.Body>
 <Tabs
  defaultActiveKey={
    sortedPlans.some((category) => category.service === "Voice")
      ? "Voice"
      : sortedPlans.length > 0
      ? sortedPlans[0].service
      : ""
  }
  id="plan-tabs"
  className="mb-3 nav-tabs vertical-tabs"
  justify
>
  {sortedPlans.map((category, index) => (
    <Tab eventKey={category.service} title={category.service} key={index} className="tab-content-buttonsa">
      {category.plans
        .sort((a, b) => parseFloat(b.price) - parseFloat(a.price)) // Descending price sort
        .map((inner, index2) => {
          // const discounted = getDiscountedPrice(inner.price);

          return (
            <div className="plan-type p-2 border-bottom recharge-cardstab" key={index2}>
              <div className="row align-items-center">
                <div className="col-10 saiprasad-col-10">
                  <div className="d-flex align-items-center">
                    <div className="price-box">
                      <span className="price">₹ {inner.price}</span>
                    </div>
                    <div className="ms-3 w-100 ias-plain-text-las">
                      <div className="title">
                        <strong>{inner.productName}</strong>
                      </div>
                      <div className="description descs">{inner.description}</div>
                      <div className="validity text-secondary">
                        Validity:{" "}
                        {inner.validityDesc
                          ? /^\d+$/.test(inner.validityDesc.trim())
                            ? parseInt(inner.validityDesc.trim(), 10) === 1
                              ? "1 day"
                              : `${inner.validityDesc.trim()} days`
                            : inner.validityDesc
                          : "N/A"}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-2 text-center saiprasad-col-2">
                  <Button
                    className="recharge-plantab"
                    onClick={() =>
                      setPlanDetails(inner.productCode, inner.price, inner.description)
                    }
                  >
                <strong>₹{inner.price}</strong>


                  </Button>
                </div>
              </div>
            </div>
          );
        })}
    </Tab>
  ))}
</Tabs>

  </Modal.Body>
</Modal>



              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Recharge;