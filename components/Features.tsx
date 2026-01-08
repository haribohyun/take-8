import React, { useState, useEffect } from 'react';
import { Guitar, Users, Music, Play, ChevronRight, User, Phone, Ticket, Copy, Check, Sparkles, ChevronDown, ArrowLeft, ScanBarcode, Loader2 } from 'lucide-react';

const Features: React.FC = () => {
  // Playlist Animation State
  const [isPlaylistOpen, setIsPlaylistOpen] = useState(false);

  // Band Members Animation State
  const [isBandTogether, setIsBandTogether] = useState(false);

  // Reservation Stage: 'intro' | 'form' | 'success'
  const [reserveStage, setReserveStage] = useState<'intro' | 'form' | 'success'>('intro');
  
  // Ticket Animation State
  const [isTearing, setIsTearing] = useState(false);
  
  // Form Submission Loading State
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Correction Mode State (Tracks if user clicked "Edit Info" from success screen)
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    referral: '',
    count: 1
  });

  const [isCopied, setIsCopied] = useState(false);

  const TICKET_PRICE = 10000;
  
  // List of members for referral
  const MEMBERS = [
    '강정은', '공지윤', '고예은', '이정대', '최영훈', '김선우', '이혁준',
    '안성준', '윤태훈', '박이다', '한지성', '류보현', '이주영', '안소희',
    '강정구', '이서린', '지인 없음/기타'
  ];

  // Playlist Expansion Cycle Effect
  useEffect(() => {
    const interval = setInterval(() => {
      setIsPlaylistOpen((prev) => !prev);
    }, 4000); 

    return () => clearInterval(interval);
  }, []);

  // Band Members Animation Cycle Effect
  useEffect(() => {
    const interval = setInterval(() => {
      setIsBandTogether((prev) => !prev);
    }, 3000); 

    return () => clearInterval(interval);
  }, []);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    // Prevent duplicate submission if already submitting
    if (isSubmitting) return;

    // Basic validation
    if (!formData.name || !formData.phone || formData.phone.length < 4 || !formData.referral) {
      alert("모든 정보를 입력해주세요.");
      return;
    }

    // Start loading state
    setIsSubmitting(true);

    // Google Sheets Submission URL (UPDATED)
    const scriptUrl = "https://script.google.com/macros/s/AKfycby7ktDE7g8lqYhoB927LGvLA29tbYNTzF555zlzAcMmVyZj43k0uJnWdaiaFt18trKaCQ/exec";
    
    const totalAmount = formData.count * TICKET_PRICE;
    const fullDepositName = `${formData.name}${formData.phone}`; // 입금자명 + 뒷번호
    
    // Construct JSON Payload according to the requested schema
    const payload = {
      name: fullDepositName,
      category: formData.referral, // Mapped to '구분' (C column) in GAS
      amount: totalAmount,
      isModified: isEditing ? "수정" : "" // Mapped to '정보수정' (F column) in GAS
    };

    // Use fetch with no-cors mode to send data to GAS Web App
    fetch(scriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain', // Use text/plain to avoid CORS preflight for JSON body
        },
        body: JSON.stringify(payload)
    })
    .then(() => {
        // Since mode is no-cors, we won't get a readable response, but we assume success if no network error.
        alert("예약 정보가 전송되었습니다!");
        setReserveStage('success');
    })
    .catch(err => {
        console.error("Error submitting form", err);
        alert("전송 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    })
    .finally(() => {
        // Stop loading state regardless of success or failure
        setIsSubmitting(false);
    });
  };

  const handleCopyAccount = () => {
    navigator.clipboard.writeText("카카오뱅크 3333-00-0000000 안성준");
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleReset = () => {
    setFormData({ name: '', phone: '', referral: '', count: 1 });
    setReserveStage('intro');
    setIsTearing(false);
    setIsEditing(false); // Reset editing state
  };

  const handleEdit = () => {
    setIsEditing(true); // Set editing state to true
    setReserveStage('form');
  };

  const handleTicketClick = () => {
    if (isTearing) return;
    setIsTearing(true);
    
    // Wait for tear animation (600ms) then switch view
    setTimeout(() => {
        setReserveStage('form');
        // Reset tearing state after view change so it's fresh if they come back
        setTimeout(() => setIsTearing(false), 500);
    }, 800);
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('ko-KR');
  };

  return (
    <div className="w-full py-24 px-6 md:px-12 lg:px-24 relative z-10 pointer-events-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Card 1: Location */}
        <div id="location-card" className="group relative bg-white/60 backdrop-blur-md border border-black/5 rounded-3xl p-8 overflow-hidden hover:border-black/20 transition-all duration-500 min-h-[400px] flex flex-col shadow-lg">
          <div className="relative z-10 pointer-events-none">
            <h3 className="text-xl font-semibold text-[#1A1A1A] mb-3">찾아오시는 길</h3>
            <p className="text-sm text-gray-600 leading-relaxed max-w-sm whitespace-pre-line">
              {`도로명 주소 : 서울특별시 서초구 주흥길 12 B1
지번 주소 : 서울특별시 서초구 반포동 741 B1
강남 교보타워 사거리 인근,
9호선 신논현역 1번출구 도보 350m`}
            </p>
          </div>
          
          <div className="flex-1 w-full mt-6 rounded-xl overflow-hidden relative border border-black/5 bg-gray-100">
             <iframe
                width="100%"
                height="100%"
                frameBorder="0"
                title="Location Map"
                marginHeight={0}
                marginWidth={0}
                scrolling="no"
                src="https://maps.google.com/maps?q=서울특별시+서초구+주흥길+12&hl=ko&z=16&output=embed"
                className="w-full h-full opacity-90 hover:opacity-100 transition-all duration-500"
                style={{ minHeight: '250px' }}
             />
             <div className="absolute inset-0 pointer-events-none border border-black/5 rounded-xl shadow-inner"></div>
          </div>
        </div>

        {/* Card 2: Reservation & Deposit Info */}
        <div id="reserve-card" className="group relative bg-white/60 backdrop-blur-md border border-black/5 rounded-3xl p-8 overflow-hidden hover:border-black/20 transition-all duration-500 min-h-[500px] flex flex-col shadow-lg">
          
          {/* Header Area */}
          <div className="relative z-10 mb-2 flex justify-between items-start min-h-[48px]">
            <div>
                {/* Dynamic Title based on Stage */}
                <h3 className="text-xl font-semibold text-[#1A1A1A] transition-all duration-300">
                    {reserveStage === 'intro' && '티켓 예매'}
                    {reserveStage === 'form' && '예매 정보 입력'}
                    {reserveStage === 'success' && '예매 접수 완료'}
                </h3>
                <p className="text-xs text-gray-500 mt-1 transition-all duration-300">
                    {reserveStage === 'intro' && '2026.02.14 SAT | 적옥춘 VOL.2'}
                    {reserveStage === 'form' && '원활한 입금 확인을 위해 정보를 입력해주세요.'}
                    {reserveStage === 'success' && '아래 계좌로 입금해주시면 예매가 확정됩니다.'}
                </p>
            </div>
            
            {/* Header Icons/Buttons */}
            {reserveStage === 'form' && (
                <button 
                  onClick={() => !isSubmitting && setReserveStage('intro')}
                  disabled={isSubmitting}
                  className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-4 h-4 text-[#1A1A1A]" />
                </button>
            )}
            {reserveStage === 'success' && (
                <div className="w-8 h-8 rounded-full bg-[#1A1A1A] flex items-center justify-center animate-bounce">
                    <Check className="w-4 h-4 text-white" />
                </div>
            )}
          </div>

          {/* STAGE: INTRO (Floating Ticket Animation) */}
          <div className={`absolute inset-0 top-20 px-8 pb-8 flex flex-col transition-all duration-500 ${reserveStage === 'intro' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
             <div className="flex-1 flex items-center justify-center perspective-[1000px] group/ticket">
                {/* 
                   3D Floating Ticket Container 
                   We split the ticket into two parts (Body & Stub) to allow tearing animation 
                */}
                <div 
                    onClick={handleTicketClick}
                    className="relative w-72 h-32 flex cursor-pointer drop-shadow-xl hover:scale-105 hover:drop-shadow-2xl transition-all duration-500 ease-out"
                >
                    
                    {/* Left Part: Main Ticket Body */}
                    <div className={`
                        flex-1 bg-white/70 backdrop-blur-xl border border-gray-200 border-r-0 rounded-l-2xl relative flex flex-col items-center justify-center
                        transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] origin-right
                        ${isTearing ? 'rotate-[-6deg] translate-y-2 scale-95 brightness-95' : 'animate-[float_4s_ease-in-out_infinite]'}
                    `}>
                        {/* Content */}
                        <div className="flex flex-col items-center gap-2 z-10">
                            <h2 className="text-black/30 font-display text-4xl tracking-tighter">赤玉春</h2>
                            <span className="text-black/30 text-[10px] tracking-[0.3em] font-semibold uppercase">26 . 02 . 14 . SAT</span>
                        </div>

                        {/* Dashed Border Line (Right side) */}
                        <div className="absolute right-0 top-2 bottom-2 w-[1px] border-r-2 border-dashed border-gray-300"></div>
                        
                        {/* Shine Effect */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/40 to-white/0 rounded-l-2xl pointer-events-none"></div>
                    </div>

                    {/* Right Part: Ticket Stub */}
                    <div className={`
                        w-20 bg-white/70 backdrop-blur-xl border border-gray-200 border-l-0 rounded-r-2xl relative flex flex-col items-center justify-center
                        transition-all duration-700 ease-in
                        ${isTearing 
                            ? 'translate-y-[150%] translate-x-4 rotate-[15deg] opacity-0' 
                            : 'animate-[float_4s_ease-in-out_infinite_200ms]'}
                    `}>
                        {/* Stub Content */}
                        <div className="flex flex-col items-center justify-center gap-2 opacity-60">
                            <ScanBarcode className="w-8 h-8 text-[#1A1A1A]" strokeWidth={1.5} />
                        </div>
                         {/* Shine Effect */}
                         <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/40 to-white/0 rounded-r-2xl pointer-events-none"></div>
                    </div>

                </div>
             </div>

             <button 
                onClick={handleTicketClick}
                className={`w-full py-4 bg-[#1A1A1A] text-white text-sm font-semibold rounded-xl hover:bg-[#1A1A1A]/80 transition-all active:scale-[0.98] shadow-lg flex items-center justify-center gap-2 group/btn mt-4 ${isTearing ? 'opacity-0 translate-y-4' : 'opacity-100'}`}
             >
                예매 시작하기
                <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
             </button>
          </div>


          {/* STAGE: FORM (Input Fields) */}
          <div className={`absolute inset-0 top-20 px-8 pb-8 flex flex-col transition-all duration-500 overflow-y-auto custom-scrollbar ${reserveStage === 'form' ? 'opacity-100 z-10 translate-x-0' : 'opacity-0 z-0 translate-x-[20px] pointer-events-none'}`}>
             <div className="flex flex-col gap-4 flex-1 pr-1 pb-2">
                
                {/* Name */}
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#1A1A1A]/70 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5" /> 입금자 성함
                    </label>
                    <input 
                        type="text" 
                        placeholder="홍길동"
                        value={formData.name}
                        disabled={isSubmitting}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        className="w-full bg-white/80 border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30 transition-all placeholder:text-gray-400 disabled:opacity-50 disabled:bg-gray-100"
                    />
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#1A1A1A]/70 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" /> 연락처 뒷번호 (동명이인 구분용)
                    </label>
                    <input 
                        type="tel" 
                        maxLength={4}
                        placeholder="1234"
                        value={formData.phone}
                        disabled={isSubmitting}
                        onChange={(e) => handleInputChange('phone', e.target.value.replace(/[^0-9]/g, ''))}
                        className="w-full bg-white/80 border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30 transition-all placeholder:text-gray-400 tracking-widest disabled:opacity-50 disabled:bg-gray-100"
                    />
                </div>

                {/* Referral Dropdown */}
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#1A1A1A]/70 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" /> 누구의 지인이신가요?
                    </label>
                    <div className="relative">
                        <select 
                            value={formData.referral}
                            disabled={isSubmitting}
                            onChange={(e) => handleInputChange('referral', e.target.value)}
                            className="w-full bg-white/80 border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30 transition-all appearance-none cursor-pointer text-[#1A1A1A] disabled:opacity-50 disabled:bg-gray-100"
                        >
                            <option value="" disabled>멤버 선택하기</option>
                            {MEMBERS.map((member) => (
                                <option key={member} value={member}>{member}</option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                </div>

                {/* Ticket Count */}
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#1A1A1A]/70 flex items-center gap-1.5">
                        <Ticket className="w-3.5 h-3.5" /> 예매 매수
                    </label>
                    <div className="flex items-center justify-between bg-white/80 border border-black/10 rounded-xl p-2">
                         <button 
                            onClick={() => handleInputChange('count', Math.max(1, formData.count - 1))}
                            disabled={isSubmitting}
                            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-black/5 text-[#1A1A1A] transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                         >
                            -
                         </button>
                         <span className="font-semibold text-[#1A1A1A] text-lg w-12 text-center">{formData.count}</span>
                         <button 
                            onClick={() => handleInputChange('count', Math.min(10, formData.count + 1))}
                            disabled={isSubmitting}
                            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-black/5 text-[#1A1A1A] transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                         >
                            +
                         </button>
                    </div>
                </div>

             </div>

             {/* Footer Price & Submit */}
             <div className="mt-4 pt-4 border-t border-black/5">
                <div className="flex justify-between items-center mb-4">
                    <span className="text-sm font-medium text-gray-500">총 결제 금액</span>
                    <span className="text-xl font-bold text-[#C85E53]">{formatPrice(formData.count * TICKET_PRICE)}원</span>
                </div>
                <button 
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className={`w-full py-3.5 bg-[#1A1A1A] text-white text-sm font-semibold rounded-xl transition-all active:scale-[0.98] shadow-md flex items-center justify-center gap-2 group/btn ${isSubmitting ? 'opacity-80 cursor-not-allowed' : 'hover:bg-[#1A1A1A]/80'}`}
                >
                    {isSubmitting ? (
                        <>
                            전송 중...
                            <Loader2 className="w-4 h-4 animate-spin" />
                        </>
                    ) : (
                        <>
                            입금 계좌 확인하기 
                            <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
                        </>
                    )}
                </button>
             </div>
          </div>

          {/* STAGE: SUCCESS (Bank Info) */}
          <div className={`absolute inset-0 top-20 px-8 pb-8 flex flex-col transition-all duration-500 overflow-y-auto custom-scrollbar ${reserveStage === 'success' ? 'opacity-100 z-10 translate-x-0' : 'opacity-0 z-0 translate-x-[20px] pointer-events-none'}`}>
            
             <div className="flex-1 flex flex-col justify-center gap-6 py-2">
                
                {/* Total Price Box */}
                <div className="bg-[#F9F9F9] rounded-2xl p-6 text-center border border-black/5">
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wider">Total Amount</p>
                    <h2 className="text-3xl font-bold text-[#1A1A1A]">{formatPrice(formData.count * TICKET_PRICE)}원</h2>
                    <p className="text-xs text-gray-400 mt-2">1매 {formatPrice(TICKET_PRICE)}원 × {formData.count}매</p>
                </div>

                {/* Important Instruction */}
                <div className="bg-red-50 rounded-xl p-4 border border-red-100 flex gap-3 items-start">
                    <Sparkles className="w-5 h-5 text-[#C85E53] shrink-0 mt-0.5" fill="currentColor" fillOpacity={0.2} />
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-[#C85E53] uppercase tracking-wide">필수 확인</p>
                        <p className="text-sm text-[#1A1A1A] font-medium leading-relaxed">
                            보내시는 분 성함을 반드시<br/>
                            <span className="bg-[#C85E53]/10 px-1 rounded text-[#C85E53] font-bold">"{formData.name || '이름'}{formData.phone || '1234'}"</span> 로 설정해주세요!
                        </p>
                        <p className="text-[11px] text-gray-500 mt-1">
                            * 입금 확인을 위해 이름 뒤에 번호 4자리를 꼭 붙여주세요.
                        </p>
                    </div>
                </div>

                {/* Bank Info */}
                <div className="space-y-2">
                    <p className="text-xs font-semibold text-gray-500 pl-1">입금 계좌</p>
                    <div 
                        onClick={handleCopyAccount}
                        className="bg-white border border-black/10 rounded-xl p-4 flex items-center justify-between cursor-pointer hover:border-black/30 hover:shadow-md transition-all group/bank active:scale-[0.99]"
                    >
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-bold bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded">카카오뱅크</span>
                                <span className="text-xs text-gray-400">예금주: 안성준</span>
                            </div>
                            <p className="text-lg font-mono font-medium text-[#1A1A1A]">3333-00-0000000</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center group-hover/bank:bg-[#1A1A1A] group-hover/bank:text-white transition-colors">
                            {isCopied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                        </div>
                    </div>
                    {isCopied && <p className="text-[10px] text-[#C85E53] text-center animate-fade-in">계좌번호가 복사되었습니다!</p>}
                </div>

             </div>

             {/* Footer Buttons */}
             <div className="mt-4 pt-4 flex gap-3 pb-2">
                 <button 
                    onClick={handleEdit}
                    className="flex-1 py-3 bg-white border border-black/10 text-[#1A1A1A] text-sm font-semibold rounded-xl hover:bg-gray-50 transition-colors active:scale-[0.98]"
                >
                    정보 수정하기
                </button>
                 <button 
                    onClick={handleReset}
                    className="flex-1 py-3 bg-gray-100 text-[#1A1A1A] text-sm font-semibold rounded-xl hover:bg-gray-200 transition-colors active:scale-[0.98]"
                >
                    처음으로
                </button>
             </div>

          </div>
        </div>

        {/* Card 3: Band Members */}
        <div id="members-card" className="group relative bg-white/60 backdrop-blur-md border border-black/5 rounded-3xl p-8 overflow-hidden hover:border-black/20 transition-all duration-500 min-h-[400px] flex flex-col shadow-lg">
          <div className="relative z-10 pointer-events-none">
            <h3 className="text-xl font-semibold text-[#1A1A1A] mb-3">밴드 구성원</h3>
            <p className="text-sm text-gray-600 leading-relaxed w-full whitespace-pre-line">
              {`보컬 - 강정은,공지윤,고예은,이정대,최영훈,김선우,이혁준
드럼 - 안성준,윤태훈,박이다,한지성
기타 - 류보현,안성준
건반 - 이주영,안소희
베이스 - 강정구,이서린`}
            </p>
          </div>
          
          <div className="flex-1 flex items-center justify-center gap-12 mt-8 select-none pointer-events-none">
              
              {/* Guitar Icon */}
              <div 
                className={`flex flex-col items-center gap-4 transition-all duration-[1500ms] ease-in-out ${
                    isBandTogether ? 'translate-x-5' : 'translate-x-0'
                }`}
              >
                 <div 
                    className={`w-16 h-16 rounded-full border flex items-center justify-center backdrop-blur-sm shadow-sm transition-all duration-[1500ms] ${
                        isBandTogether 
                            ? 'bg-black/5 border-black/20' 
                            : 'bg-white/80 border-gray-200'
                    }`}
                 >
                    <Guitar 
                        className={`w-6 h-6 transition-colors duration-[1500ms] ${
                            isBandTogether ? 'text-[#1A1A1A]' : 'text-gray-500'
                        }`} 
                    />
                 </div>
                 <div 
                    className={`h-px w-12 bg-gradient-to-r from-transparent to-transparent transition-colors duration-[1500ms] ${
                        isBandTogether ? 'via-black/20' : 'via-gray-300'
                    }`}
                 ></div>
              </div>
              
              {/* Users Icon */}
              <div 
                className={`flex flex-col items-center gap-4 transition-all duration-[1500ms] ease-in-out ${
                    isBandTogether ? '-translate-x-5' : 'translate-x-0'
                }`}
              >
                 <div 
                    className={`w-16 h-16 rounded-full border flex items-center justify-center backdrop-blur-sm shadow-sm transition-all duration-[1500ms] ${
                        isBandTogether 
                            ? 'bg-black/5 border-black/20' 
                            : 'bg-white/80 border-gray-200'
                    }`}
                 >
                    <Users 
                        className={`w-6 h-6 transition-colors duration-[1500ms] ${
                            isBandTogether ? 'text-[#1A1A1A]' : 'text-gray-500'
                        }`} 
                    />
                 </div>
                 <div 
                    className={`h-px w-12 bg-gradient-to-r from-transparent to-transparent transition-colors duration-[1500ms] ${
                        isBandTogether ? 'via-black/20' : 'via-gray-300'
                    }`}
                 ></div>
              </div>
          </div>
          
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-black/5 blur-[50px] rounded-full pointer-events-none"></div>
        </div>

        {/* Card 4: Playlist */}
        <div id="playlist-card" className="group relative bg-white/60 backdrop-blur-md border border-black/5 rounded-3xl p-8 overflow-hidden hover:border-black/20 transition-all duration-500 min-h-[400px] flex flex-col shadow-lg">
          <div className="relative z-10 pointer-events-none w-full">
            <h3 className="text-xl font-semibold text-[#1A1A1A] mb-4">플레이 리스트</h3>
            <div className="grid grid-cols-1 gap-y-6 text-sm text-gray-500">
              
              <div className="flex flex-col gap-1">
                <span className="text-[#1A1A1A] font-medium">SET.1</span>
                <span className="leading-tight">등대</span>
                <span className="leading-tight">FIND ME</span>
              </div>
              
              <div className="flex flex-col gap-2">
                <span className="text-[#1A1A1A] font-medium">SET.2</span>
                <span className="leading-tight">VALERIE</span>
                <span className="leading-tight">타잔</span>
                <span className="leading-tight">BOULEVARD OF BROKEN DREAMS</span>
                <span className="leading-tight">DON'T LOOK BACK IN ANGER</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[#1A1A1A] font-medium">SET.3</span>
                <span className="leading-tight">시퍼런 봄</span>
                <span className="leading-tight">꽃에 망령</span>
                <span className="leading-tight">계속 웃을 순 없어</span>
                <span className="leading-tight">숙명</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[#1A1A1A] font-medium">SET.4</span>
                <span className="leading-tight">항해</span>
                <span className="leading-tight">ㅈㅣㅂ</span>
                <span className="leading-tight">불꽃놀이</span>
                <span className="leading-tight">DROWNING</span>
              </div>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center mt-8 relative select-none pointer-events-none min-h-[180px]">
             <div className="relative w-52 h-full flex items-center justify-center perspective-[1000px]">
                
                {/* Track 1 (Background) */}
                <div 
                    className={`absolute w-full h-14 bg-white border border-gray-200 rounded-xl flex items-center px-4 gap-3 shadow-sm transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                        isPlaylistOpen ? '-translate-y-[120%] scale-100 opacity-100' : 'translate-y-0 scale-95 opacity-60'
                    }`}
                    style={{ zIndex: isPlaylistOpen ? 2 : 1 }}
                >
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                         <Music className="w-3.5 h-3.5 text-gray-400" />
                    </div>
                    <div className="flex-1 space-y-1.5">
                        <div className="w-16 h-1 rounded-full bg-gray-200"></div>
                        <div className="w-24 h-1 rounded-full bg-gray-100"></div>
                    </div>
                </div>

                {/* Track 2 (Active) */}
                <div 
                    className={`absolute w-full h-14 bg-white border border-gray-100 rounded-xl flex items-center px-4 gap-3 shadow-xl z-10 transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                        isPlaylistOpen ? 'translate-y-0 scale-110 border-black/20' : 'translate-y-0 scale-100 border-gray-200'
                    }`}
                >
                    <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center overflow-hidden">
                        <div className="flex gap-[2px] items-end h-3 pb-0.5">
                           <div className="w-[2px] bg-[#1A1A1A] animate-[bounce_0.8s_infinite] h-2 rounded-full"></div>
                           <div className="w-[2px] bg-[#1A1A1A] animate-[bounce_1.1s_infinite] h-3 rounded-full"></div>
                           <div className="w-[2px] bg-[#1A1A1A] animate-[bounce_0.9s_infinite] h-1.5 rounded-full"></div>
                        </div>
                    </div>
                    <div className="flex-1 space-y-1.5">
                        <div className="w-20 h-1.5 rounded-full bg-gray-300"></div>
                        <div className="w-12 h-1 rounded-full bg-gray-100"></div>
                    </div>
                     <div className="text-gray-400">
                        <Play className="w-3 h-3 fill-current" />
                     </div>
                </div>

                {/* Track 3 (Background) */}
                <div 
                    className={`absolute w-full h-14 bg-white border border-gray-200 rounded-xl flex items-center px-4 gap-3 shadow-sm transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                        isPlaylistOpen ? 'translate-y-[120%] scale-100 opacity-100' : 'translate-y-0 scale-95 opacity-60'
                    }`}
                    style={{ zIndex: isPlaylistOpen ? 2 : 0 }}
                >
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                         <Music className="w-3.5 h-3.5 text-gray-400" />
                    </div>
                    <div className="flex-1 space-y-1.5">
                        <div className="w-14 h-1 rounded-full bg-gray-200"></div>
                        <div className="w-20 h-1 rounded-full bg-gray-100"></div>
                    </div>
                </div>

             </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Features;